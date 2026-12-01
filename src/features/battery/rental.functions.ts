import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const rentBattery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ bid: z.string().min(1).max(100), sid: z.string().min(1).max(100) }))
  .handler(async ({ context, data }) => {
    const { error: te } = await context.supabase.rpc("app_time_refresh");
    if (te) throw new Error(te.message);
    const { error: ee } = await context.supabase.rpc("app_eligibility_refresh");
    if (ee) throw new Error(ee.message);
    const { data: r, error } = await context.supabase.rpc("app_rent", data);
    if (error) throw new Error(error.message);
    return r as {
      message: string;
      battery_id: string;
      station_id: string;
      rental_time: string;
      rental_period_days: number;
    };
  });
