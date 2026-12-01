import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
export const Route = createFileRoute("/api/public/certificate")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const headers = {
          "Cache-Control": "no-store, private",
          "X-Certificate-Response": "app",
          "X-Content-Type-Options": "nosniff",
        };
        const fail = (code: string, message: string, status: number) =>
          Response.json({ code, message }, { status, headers });
        const token = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
        if (!token) return fail("unauthenticated", "authentication failed, sign in again", 401);
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key)
          return fail("request_failed", "file request failed, reload the page and try again", 503);
        const db = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: { Authorization: `Bearer ${token}` },
            fetch: (i, o) => {
              const h = new Headers(o?.headers);
              h.set("apikey", key);
              return fetch(i, { ...o, headers: h });
            },
          },
        });
        const { data: user, error } = await db.auth.getUser(token);
        if (error || !user.user)
          return fail("unauthenticated", "authentication failed, sign in again", 401);
        const uid = new URL(request.url).searchParams.get("user_id");
        if (!uid) return fail("not_found", "certificate file not found", 404);
        const { data: path, error: ce } = await db.rpc("app_certificate", { uid });
        if (ce) {
          if (ce.message === "session expired, sign in again")
            return fail("session_expired", ce.message, 401);
          if (ce.message === "authentication failed, sign in again")
            return fail("unauthenticated", ce.message, 401);
          if (ce.message === "access denied") return fail("access_denied", ce.message, 403);
          if (ce.message === "certificate file not found")
            return fail("not_found", ce.message, 404);
          return fail("request_failed", "file request failed, reload the page and try again", 500);
        }
        if (typeof path !== "string") return fail("not_found", "certificate file not found", 404);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: file, error: fe } = await supabaseAdmin.storage
          .from("certificates")
          .download(path);
        if (fe || !file) return fail("not_found", "certificate file not found", 404);
        const bytes = await file.arrayBuffer();
        return new Response(bytes, {
          headers: {
            ...headers,
            "Content-Type": file.type,
            "Content-Disposition": `attachment; filename="certificate.${path.split(".").at(-1)}"`,
          },
        });
      },
    },
  },
});
