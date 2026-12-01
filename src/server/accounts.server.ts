import { createServerOnlyFn } from "@tanstack/react-start";
export const initializeAccounts = createServerOnlyFn(async () => {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const accounts = [
    {
      user_id: "welfare-admin",
      user_name: "Unyeong Park",
      role: "administrator",
      graduation_year: null,
      user_status: null,
      eligibility_status: false,
    },
    {
      user_id: "23102088",
      user_name: "Minjun Choi",
      role: "user",
      graduation_year: 2028,
      user_status: "Enrolled",
      eligibility_status: true,
    },
    {
      user_id: "23102034",
      user_name: "Hajun Lee",
      role: "user",
      graduation_year: 2028,
      user_status: "Enrolled",
      eligibility_status: true,
    },
    {
      user_id: "21102010",
      user_name: "Jihu Oh",
      role: "user",
      graduation_year: 2025,
      user_status: "Enrolled",
      eligibility_status: true,
    },
    {
      user_id: "21102099",
      user_name: "Long-Term Demo User",
      role: "user",
      graduation_year: 2028,
      user_status: "Enrolled",
      eligibility_status: true,
    },
  ] as const;
  for (const a of accounts) {
    const { data: link, error: le } = await db
      .from("user_roles")
      .select("*")
      .eq("user_id", a.user_id)
      .maybeSingle();
    if (le) throw new Error("account initialization failed");
    if (link) {
      const { data } = await db.auth.admin.getUserById(link.auth_user_id);
      if (data.user) continue;
    }
    let accountId: string | undefined;
    for (let page = 1; ; page++) {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error("account initialization failed");
      const found = data.users.find((u) => u.email === `${a.user_id}@battery.app.local`);
      if (found) {
        accountId = found.id;
        break;
      }
      if (data.users.length < 1000) break;
    }
    if (!accountId) {
      const { data, error } = await db.auth.admin.createUser({
        email: `${a.user_id}@battery.app.local`,
        password: "powerbank1234",
        email_confirm: true,
      });
      if (error || !data.user) throw new Error("account initialization failed");
      accountId = data.user.id;
    }
    const { data: existing, error } = await db
      .from("User")
      .select("user_id")
      .eq("user_id", a.user_id)
      .maybeSingle();
    if (error) throw new Error("account initialization failed");
    if (!existing) {
      const { error } = await db.from("User").insert({ ...a, approval_status: "Approved" });
      if (error) throw new Error("account initialization failed");
    }
    const { error: linkError } = await db
      .from("user_roles")
      .upsert(
        { auth_user_id: accountId, user_id: a.user_id, role: a.role },
        { onConflict: "auth_user_id" },
      );
    if (linkError) throw new Error("account initialization failed");
  }
});
