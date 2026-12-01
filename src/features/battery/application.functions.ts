import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validYear, validCertificate, studentFormat } from "./validation";
export const apply = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      user_id: z.string().max(8),
      user_name: z.string().trim().min(1).max(100),
      password: z.string().max(256),
      graduation_year: z.number().int(),
      type: z.string().max(100),
      filename: z.string().max(200),
      bytes: z.string().max(7000000),
    }),
  )
  .handler(async ({ data }) => {
    if (!studentFormat(data.user_id, data.password)) throw new Error("invalid format");
    if (!validYear(data.graduation_year, new Date()))
      throw new Error("graduation year outside the allowed range");
    const raw = Uint8Array.from(atob(data.bytes), (c) => c.charCodeAt(0));
    if (!validCertificate(raw.length, data.type)) throw new Error("file missing or not allowed");
    const pdf = raw[0] === 37 && raw[1] === 80 && raw[2] === 68 && raw[3] === 70;
    const png = raw[0] === 137 && raw[1] === 80 && raw[2] === 78 && raw[3] === 71;
    const jpg = raw[0] === 255 && raw[1] === 216 && raw[2] === 255;
    if (!(data.type === "application/pdf" ? pdf : data.type === "image/png" ? png : jpg))
      throw new Error("file missing or not allowed");
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("application failed, try again");
    const publicDb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (i, o) => {
          const h = new Headers(o?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
            h.delete("Authorization");
          h.set("apikey", key);
          return fetch(i, { ...o, headers: h });
        },
      },
    });
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: old, error: oe } = await db
      .from("User")
      .select("approval_status,role")
      .eq("user_id", data.user_id)
      .maybeSingle();
    if (oe) throw new Error("application failed, try again");
    if (old?.approval_status === "Approved" || old?.role === "administrator")
      throw new Error("student ID already registered");
    let authId: string | undefined;
    let created = false;
    if (old) {
      const { data: link } = await db
        .from("user_roles")
        .select("auth_user_id")
        .eq("user_id", data.user_id)
        .single();
      if (!link) throw new Error("authentication failed");
      const bearer = getRequest()
        .headers.get("Authorization")
        ?.replace(/^Bearer /, "");
      if (bearer) {
        const { data: user } = await publicDb.auth.getUser(bearer);
        if (user.user?.id === link.auth_user_id) {
          await publicDb.auth.setSession({ access_token: bearer, refresh_token: "" });
          const { error } = await publicDb.rpc("app_actor");
          if (!error) authId = link.auth_user_id;
        }
      }
      if (!authId) {
        const { data: r, error } = await publicDb.auth.signInWithPassword({
          email: `${data.user_id}@battery.app.local`,
          password: data.password,
        });
        if (error || r.user?.id !== link.auth_user_id) throw new Error("authentication failed");
        authId = r.user.id;
      }
    } else {
      const { data: r, error } = await db.auth.admin.createUser({
        email: `${data.user_id}@battery.app.local`,
        password: data.password,
        email_confirm: true,
      });
      if (error || !r.user) throw new Error("application failed, try again");
      authId = r.user.id;
      created = true;
    }
    const ext = data.type === "application/pdf" ? "pdf" : data.type === "image/png" ? "png" : "jpg";
    const path = `${data.user_id}/${crypto.randomUUID()}.${ext}`;
    try {
      const { error } = await db.storage
        .from("certificates")
        .upload(path, raw, { contentType: data.type, upsert: false });
      if (error) throw new Error("file missing or not allowed");
      const { error: ce } = await db.rpc("app_application_commit", {
        uid: data.user_id,
        name: data.user_name,
        year: data.graduation_year,
        file_path: path,
        auth_id: authId,
      });
      if (ce) throw new Error(ce.message);
    } catch (e) {
      await db.storage.from("certificates").remove([path]);
      if (created && authId) await db.auth.admin.deleteUser(authId);
      throw e;
    }
    return { message: "application submitted, sign in to view your application" };
  });
export const approveApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      uid: z.string().regex(/^\d{8}$/),
      approve: z.boolean(),
      reason: z.string().max(2000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { data: r, error } = await context.supabase.rpc("app_approval", data);
    if (error) throw new Error(error.message);
    return r as { message: string };
  });
export const changePassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      current: z.string().max(256),
      password: z.string().min(8, "invalid format").max(256),
    }),
  )
  .handler(async ({ context, data }) => {
    const { data: u, error } = await context.supabase.rpc("app_actor");
    if (error || !u) throw new Error(error?.message ?? "authentication failed");
    if (u.approval_status !== "Approved") throw new Error("access denied");
    const { error: pe } = await context.supabase.auth.updateUser({
      password: data.password,
      current_password: data.current,
    });
    if (pe) throw new Error("current password is wrong");
    return { message: "password changed" };
  });
