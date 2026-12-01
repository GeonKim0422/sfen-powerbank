import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Snapshot } from "./types";
export const login = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      user_id: z
        .string()
        .trim()
        .min(1)
        .max(80)
        .regex(/^[a-zA-Z0-9-]+$/),
      password: z.string().min(1).max(256),
    }),
  )
  .handler(async ({ data }) => {
    const { initializeAccounts } = await import("@/server/accounts.server");
    await initializeAccounts();
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("authentication failed");
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (h.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_"))
            h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const { data: result, error } = await db.auth.signInWithPassword({
      email: `${data.user_id.toLowerCase()}@battery.app.local`,
      password: data.password,
    });
    if (error || !result.session) throw new Error("authentication failed");
    const { data: actor, error: ae } = await db.rpc("app_actor");
    if (ae || !actor) throw new Error(ae?.message ?? "authentication failed");
    if (actor.role === "administrator") {
      const { error } = await db.rpc("app_seed_if_empty");
      if (error) throw new Error(error.message);
    }
    return {
      access_token: result.session.access_token,
      refresh_token: result.session.refresh_token,
      user: actor,
    };
  });
export const snapshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error: te } = await context.supabase.rpc("app_time_refresh");
    if (te) throw new Error(te.message);
    const { data, error } = await context.supabase.rpc("app_snapshot");
    if (error) throw new Error(error.message);
    return data as unknown as Snapshot;
  });
export const foundation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      action: z.enum(["station_create", "station_edit", "register", "relocate", "reset"]),
      p: z.record(z.string(), z.union([z.string(), z.number()])),
    }),
  )
  .handler(async ({ context, data }) => {
    if (data.action === "reset") {
      const { data: admin, error } = await context.supabase.rpc("app_admin");
      if (error || !admin) throw new Error(error?.message ?? "access denied");
      const { initializeAccounts } = await import("@/server/accounts.server");
      await initializeAccounts();
    }
    if (["register", "relocate"].includes(data.action)) {
      const { error } = await context.supabase.rpc("app_time_refresh");
      if (error) throw new Error(error.message);
    }
    const response =
      data.action === "reset"
        ? await context.supabase.rpc("app_reset")
        : await context.supabase.rpc("app_foundation", { action: data.action, p: data.p });
    const { data: result, error } = response;
    if (error)
      throw new Error(
        data.action === "reset" && error.message !== "seed reset in progress, try again"
          ? "reset failed, no data was changed"
          : error.message,
      );
    return result as { message: string };
  });
export const authorizeScreen = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ screen: z.string().max(60) }))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("app_screen", { screen: data.screen });
    if (error) throw new Error(error.message);
    return true;
  });
