CREATE OR REPLACE FUNCTION public.app_time_refresh() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public."SystemSetting"; t timestamptz:=clock_timestamp(); x record; r public."Rental";
BEGIN
  PERFORM public.app_actor(); PERFORM public.app_lock();
  SELECT * INTO s FROM public."SystemSetting";
  FOR x IN SELECT battery_id FROM public."Battery" WHERE status='Charging' ORDER BY battery_id LOOP
    PERFORM public.tr_charge(x.battery_id,t);
  END LOOP;
  FOR r IN SELECT q.* FROM public."Rental" q JOIN public."Battery" b ON b.battery_id=q.battery_id WHERE b.status='Rented' AND q.return_time IS NULL ORDER BY q.rental_time LOOP
    IF public.rental_days(r,t,s.time_scale) > s.rental_period_days THEN
      PERFORM public.transition(r.battery_id,'Overdue','Overdue',NULL,r.rental_id,r.rental_time + (s.rental_period_days+1)*interval '24 hours'/s.time_scale);
    END IF;
  END LOOP;
  FOR r IN SELECT q.* FROM public."Rental" q JOIN public."Battery" b ON b.battery_id=q.battery_id WHERE b.status='Overdue' AND q.return_time IS NULL ORDER BY q.rental_time LOOP
    IF public.rental_days(r,t,s.time_scale) > s.long_term_days THEN
      PERFORM public.transition(r.battery_id,'Disposed','Long-term non-return',NULL,r.rental_id,r.rental_time + (s.long_term_days+1)*interval '24 hours'/s.time_scale);
      UPDATE public."User" SET eligibility_status=false, suspended_until='9999-12-31 00:00:00+00' WHERE user_id=r.user_id;
      UPDATE public."Rental" SET penalty_type='Long-term non-return', compensation_multiplier=3 WHERE rental_id=r.rental_id;
    END IF;
  END LOOP;
END $$;