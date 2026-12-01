import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export type ReturnResult = {
  message: string;
  status: string;
  compensation_amount: number;
  suspended_until: string | null;
};
export const returnBattery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sid: z.string().min(1).max(100) }))
  .handler(async ({ context, data }) => {
    const { error: te } = await context.supabase.rpc("app_time_refresh");
    if (te) throw new Error(te.message);
    const { data: r, error } = await context.supabase.rpc("app_return", data);
    if (error) throw new Error(error.message);
    return r as ReturnResult;
  });
