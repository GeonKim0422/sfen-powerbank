import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const maintain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      action: z.enum(["repair", "collect", "dispose"]),
      bid: z.string().min(1).max(100),
    }),
  )
  .handler(async ({ context, data }) => {
    const { error: te } = await context.supabase.rpc("app_time_refresh");
    if (te) throw new Error(te.message);
    const { data: r, error } = await context.supabase.rpc("app_maintenance", {
      action: data.action,
      bid: data.bid,
    });
    if (error) throw new Error(error.message);
    return r as { message: string; status: string };
  });
export const confirmCompensation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ rid: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { data: r, error } = await context.supabase.rpc("app_confirm_compensation", data);
    if (error) throw new Error(error.message);
    return r as { message: string };
  });
export const reportLost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error: te } = await context.supabase.rpc("app_time_refresh");
    if (te) throw new Error(te.message);
    const { data: r, error } = await context.supabase.rpc("app_report_lost");
    if (error) throw new Error(error.message);
    return r as {
      message: string;
      battery_id: string;
      compensation_amount: number;
      overdue_days: number;
      suspended_until: string | null;
    };
  });
