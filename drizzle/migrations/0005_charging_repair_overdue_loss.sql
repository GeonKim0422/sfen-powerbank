CREATE FUNCTION public.tr_charge(bid text, upto timestamptz) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public."Battery"; s public."SystemSetting"; ct timestamptz; last_reason text;
BEGIN
  SELECT * INTO s FROM public."SystemSetting";
  SELECT * INTO b FROM public."Battery" WHERE battery_id=bid FOR UPDATE;
  IF NOT FOUND OR b.status<>'Charging' THEN RETURN; END IF;
  ct := b.charge_started_at + ceil((100-b.current_charge)/s.charging_speed) * interval '1 minute';
  IF ct > upto THEN RETURN; END IF;
  UPDATE public."Battery" SET current_charge=100 WHERE battery_id=bid;
  SELECT reason INTO last_reason FROM public."BatteryStatusHistory" WHERE battery_id=bid AND reason IS DISTINCT FROM 'Relocation' ORDER BY changed_at DESC, history_id DESC LIMIT 1;
  IF last_reason='Repair success' THEN
    PERFORM public.transition(bid,'Available',NULL,NULL,NULL,ct);
  ELSIF random()*100 < s.charging_fault_probability THEN
    PERFORM public.transition(bid,'UnderRepair','Fault during charging',NULL,NULL,ct);
  ELSE
    PERFORM public.transition(bid,'Available',NULL,NULL,NULL,ct);
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.tr_charge(text,timestamptz) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.transition(bid text, dest text, why text, actor text, rid uuid DEFAULT NULL, at_time timestamptz DEFAULT clock_timestamp(), station text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE b public."Battery"; BEGIN SELECT * INTO b FROM public."Battery" WHERE battery_id=bid FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'battery not found'; END IF;
IF why='Relocation' AND b.status='Charging' THEN PERFORM public.tr_charge(bid,at_time); SELECT * INTO b FROM public."Battery" WHERE battery_id=bid FOR UPDATE; dest:=b.status; END IF;
IF NOT ((b.status='Charging' AND dest IN ('Available','UnderRepair','Disposed')) OR (b.status='Available' AND dest='Rented') OR (b.status='Rented' AND dest IN ('Charging','Overdue','Lost')) OR (b.status='Overdue' AND dest IN ('Charging','Lost','Disposed')) OR (b.status='Lost' AND dest='Disposed') OR (b.status='UnderRepair' AND dest IN ('Charging','Disposed')) OR (b.status=dest AND why='Relocation' AND b.status IN ('Available','Charging','UnderRepair'))) THEN RAISE EXCEPTION 'invalid battery transition'; END IF; UPDATE public."Battery" SET status=dest,station_id=COALESCE(station,b.station_id) WHERE battery_id=bid; INSERT INTO public."BatteryStatusHistory"(battery_id,from_status,to_status,changed_at,changed_by,station_id,reason,rental_id) VALUES(bid,b.status,dest,at_time,actor,COALESCE(station,b.station_id),why,rid); END $$;

CREATE OR REPLACE FUNCTION public.app_time_refresh() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public."SystemSetting"; t timestamptz:=clock_timestamp(); x record;
BEGIN
  PERFORM public.app_actor(); PERFORM public.app_lock();
  SELECT * INTO s FROM public."SystemSetting";
  FOR x IN SELECT battery_id FROM public."Battery" WHERE status='Charging' ORDER BY battery_id LOOP
    PERFORM public.tr_charge(x.battery_id,t);
  END LOOP;
  FOR x IN SELECT r.* FROM public."Rental" r JOIN public."Battery" b ON b.battery_id=r.battery_id WHERE b.status='Rented' AND r.return_time IS NULL ORDER BY r.rental_time LOOP
    IF public.rental_days(x::public."Rental",t,s.time_scale) > s.rental_period_days THEN
      PERFORM public.transition(x.battery_id,'Overdue','Overdue',NULL,x.rental_id,x.rental_time + (s.rental_period_days+1)*interval '24 hours'/s.time_scale);
    END IF;
  END LOOP;
  FOR x IN SELECT r.* FROM public."Rental" r JOIN public."Battery" b ON b.battery_id=r.battery_id WHERE b.status='Overdue' AND r.return_time IS NULL ORDER BY r.rental_time LOOP
    IF public.rental_days(x::public."Rental",t,s.time_scale) > s.long_term_days THEN
      PERFORM public.transition(x.battery_id,'Disposed','Long-term non-return',NULL,x.rental_id,x.rental_time + (s.long_term_days+1)*interval '24 hours'/s.time_scale);
      UPDATE public."User" SET eligibility_status=false, suspended_until='9999-12-31 00:00:00+00' WHERE user_id=x.user_id;
      UPDATE public."Rental" SET penalty_type='Long-term non-return', compensation_multiplier=3 WHERE rental_id=x.rental_id;
    END IF;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.app_return(sid text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public."User"; r public."Rental"; b public."Battery"; station public."Station"; s public."SystemSetting"; t timestamptz:=clock_timestamp(); st text:='Charging'; od integer; su timestamptz:=NULL; mult integer:=0;
BEGIN
  u:=public.app_actor(); IF u.role<>'user' OR u.approval_status<>'Approved' THEN RAISE EXCEPTION 'access denied'; END IF;
  PERFORM public.app_lock(); SELECT * INTO s FROM public."SystemSetting";
  SELECT * INTO u FROM public."User" WHERE user_id=u.user_id FOR UPDATE;
  SELECT x.* INTO r FROM public."Rental" x JOIN public."Battery" z ON z.battery_id=x.battery_id WHERE x.user_id=u.user_id AND x.return_time IS NULL AND z.status IN ('Rented','Overdue') FOR UPDATE OF x;
  IF NOT FOUND THEN RAISE EXCEPTION 'no battery to return'; END IF;
  SELECT * INTO b FROM public."Battery" WHERE battery_id=r.battery_id FOR UPDATE;
  SELECT * INTO station FROM public."Station" WHERE station_id=sid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'select the station again'; END IF;
  IF public.occupancy(sid)>=station.slot_capacity THEN RAISE EXCEPTION 'station is full'; END IF;
  UPDATE public."Rental" SET return_station_id=sid,return_time=t WHERE rental_id=r.rental_id RETURNING * INTO r;
  UPDATE public."Battery" SET used_count=used_count+1,current_charge=floor(random()*51)::integer,charge_started_at=t WHERE battery_id=b.battery_id RETURNING * INTO b;
  PERFORM public.transition(b.battery_id,'Charging',NULL,u.user_id,r.rental_id,t,sid);
  IF b.used_count>=b.cycle_life THEN
    PERFORM public.transition(b.battery_id,'Disposed','Cycle life exhausted',NULL,r.rental_id,t); st:='Disposed';
  ELSIF random()*100 < s.in_use_failure_probability THEN
    PERFORM public.transition(b.battery_id,'UnderRepair','In-use failure',NULL,r.rental_id,t); st:='UnderRepair';
    UPDATE public."Rental" SET penalty_type='Damage',compensation_multiplier=1 WHERE rental_id=r.rental_id; mult:=1;
  END IF;
  od:=greatest(0,public.rental_days(r,t,s.time_scale)-s.rental_period_days);
  IF od>0 THEN
    su:=t+od*interval '24 hours'/s.time_scale;
    UPDATE public."User" SET eligibility_status=false,suspended_until=su WHERE user_id=u.user_id;
    UPDATE public."Rental" SET penalty_type='Overdue',compensation_multiplier=0 WHERE rental_id=r.rental_id AND penalty_type IS NULL;
  END IF;
  RETURN jsonb_build_object('message',CASE WHEN st='Charging' THEN 'rentable after charging' WHEN st='Disposed' THEN 'cycle life reached' ELSE 'failure determined' END,'status',st,'compensation_amount',s.battery_unit_price*mult,'suspended_until',su,'return_time',t);
END $$;

CREATE FUNCTION public.app_report_lost() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public."User"; r public."Rental"; s public."SystemSetting"; t timestamptz:=clock_timestamp(); od integer; su timestamptz:=NULL;
BEGIN
  u:=public.app_actor(); IF u.role<>'user' OR u.approval_status<>'Approved' THEN RAISE EXCEPTION 'access denied'; END IF;
  PERFORM public.app_lock(); SELECT * INTO s FROM public."SystemSetting";
  SELECT * INTO u FROM public."User" WHERE user_id=u.user_id FOR UPDATE;
  SELECT x.* INTO r FROM public."Rental" x JOIN public."Battery" z ON z.battery_id=x.battery_id WHERE x.user_id=u.user_id AND x.return_time IS NULL AND z.status IN ('Rented','Overdue') FOR UPDATE OF x;
  IF NOT FOUND THEN RAISE EXCEPTION 'no battery on rental'; END IF;
  od:=greatest(0,public.rental_days(r,t,s.time_scale)-s.rental_period_days);
  PERFORM public.transition(r.battery_id,'Lost','Lost report',u.user_id,r.rental_id,t);
  UPDATE public."Rental" SET penalty_type='Lost',compensation_multiplier=1 WHERE rental_id=r.rental_id;
  IF od>0 THEN su:=t+od*interval '24 hours'/s.time_scale; UPDATE public."User" SET eligibility_status=false,suspended_until=su WHERE user_id=u.user_id; END IF;
  RETURN jsonb_build_object('message','loss reported','battery_id',r.battery_id,'compensation_amount',s.battery_unit_price,'overdue_days',od,'suspended_until',su);
END $$;

CREATE FUNCTION public.app_maintenance(action text, bid text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public."User"; b public."Battery"; s public."SystemSetting"; t timestamptz:=clock_timestamp(); why text;
BEGIN
  u:=public.app_actor(); IF u.role<>'administrator' THEN RAISE EXCEPTION 'access denied'; END IF;
  PERFORM public.app_lock(); SELECT * INTO s FROM public."SystemSetting";
  SELECT * INTO b FROM public."Battery" WHERE battery_id=bid FOR UPDATE;
  IF b.status='Disposed' THEN SELECT reason INTO why FROM public."BatteryStatusHistory" WHERE battery_id=bid AND to_status='Disposed' ORDER BY changed_at DESC,history_id DESC LIMIT 1; END IF;
  IF action='repair' THEN
    IF NOT FOUND OR b.status IS DISTINCT FROM 'UnderRepair' THEN RAISE EXCEPTION 'battery is not under repair'; END IF;
    IF random()*100 < s.repair_success_probability THEN
      UPDATE public."Battery" SET charge_started_at=t WHERE battery_id=bid;
      PERFORM public.transition(bid,'Charging','Repair success',u.user_id,NULL,t);
      RETURN jsonb_build_object('message','repair succeeded, battery is charging','status','Charging');
    END IF;
    PERFORM public.transition(bid,'Disposed','Repair failure',u.user_id,NULL,t);
    RETURN jsonb_build_object('message','repair failed, battery disposed','status','Disposed');
  ELSIF action='collect' THEN
    IF b.status IS DISTINCT FROM 'Disposed' OR b.disposal_confirmed_at IS NOT NULL OR why IS DISTINCT FROM 'Cycle life exhausted' THEN RAISE EXCEPTION 'battery is not awaiting collection'; END IF;
    UPDATE public."Battery" SET disposal_confirmed_at=t WHERE battery_id=bid;
    RETURN jsonb_build_object('message','battery collected','status','Disposed');
  ELSIF action='dispose' THEN
    IF b.status='Lost' THEN
      UPDATE public."Battery" SET disposal_confirmed_at=t WHERE battery_id=bid;
      PERFORM public.transition(bid,'Disposed','Lost disposal',u.user_id,NULL,t);
    ELSIF b.status='Disposed' AND b.disposal_confirmed_at IS NULL AND why IN ('Repair failure','Long-term non-return') THEN
      UPDATE public."Battery" SET disposal_confirmed_at=t WHERE battery_id=bid;
    ELSE RAISE EXCEPTION 'already processed'; END IF;
    RETURN jsonb_build_object('message','battery disposed','status','Disposed');
  END IF;
  RAISE EXCEPTION 'invalid input';
END $$;

CREATE FUNCTION public.app_confirm_compensation(rid uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public."User"; n integer;
BEGIN
  u:=public.app_actor(); IF u.role<>'administrator' THEN RAISE EXCEPTION 'access denied'; END IF;
  PERFORM public.app_lock();
  UPDATE public."Rental" SET compensation_confirmed_at=clock_timestamp() WHERE rental_id=rid AND compensation_multiplier>0 AND compensation_confirmed_at IS NULL;
  GET DIAGNOSTICS n=ROW_COUNT; IF n=0 THEN RAISE EXCEPTION 'already processed'; END IF;
  RETURN jsonb_build_object('message','compensation confirmed');
END $$;

REVOKE EXECUTE ON FUNCTION public.app_report_lost(),public.app_maintenance(text,text),public.app_confirm_compensation(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.app_report_lost(),public.app_maintenance(text,text),public.app_confirm_compensation(uuid) TO authenticated,service_role;