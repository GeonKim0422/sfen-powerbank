import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowRight, Eye, EyeOff, BatteryCharging, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Brand, Field } from "@/features/battery/layout";
import { login } from "@/features/battery/api.functions";
import { pageMeta } from "@/features/battery/types";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/")({ head: () => pageMeta("Login"), component: Login });
function Login() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  return (
    <div className="login-page">
      <header className="login-header">
        <Brand />
        <span className="login-program">Student Welfare Program</span>
      </header>
      <main className="login-main">
        <div className="login-symbol">
          <BatteryCharging size={36} />
        </div>
        <div className="eyebrow">CAMPUS SHARED BATTERY SERVICE</div>
        <h1>Welcome back.</h1>
        <p className="login-intro">Sign in to your Shared Battery account.</p>
        <form
          className="login-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const f = new FormData(e.currentTarget);
            try {
              const r = await login({
                data: { user_id: String(f.get("user_id")), password: String(f.get("password")) },
              });
              const { error } = await supabase.auth.setSession({
                access_token: r.access_token,
                refresh_token: r.refresh_token,
              });
              if (error) throw new Error("authentication failed");
              await navigate({
                to: r.user.approval_status === "Approved" ? "/inventory" : "/application",
              });
            } catch (e) {
              setError(e instanceof Error ? e.message : "authentication failed");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="User ID">
            <input
              name="user_id"
              autoComplete="username"
              required
              placeholder="Enter your user ID"
            />
          </Field>
          <Field label="Password">
            <div className="password-input">
              <input
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter your password"
              />
              <Button
                variant="ghost"
                type="button"
                size="icon"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </Button>
            </div>
          </Field>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button className="login-submit" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Login"}
            <ArrowRight />
          </Button>
        </form>
        <div className="login-signup">
          New to the program?<Link to="/sign-up">Sign Up</Link>
        </div>
        <div className="login-security">
          <ShieldCheck size={15} />
          <span>University accounts only · Secure sign-in</span>
        </div>
      </main>
      <footer className="login-footer">
        <span>Shared Battery · University Welfare</span>
        <span>Korea Standard Time · UTC+9</span>
      </footer>
    </div>
  );
}
