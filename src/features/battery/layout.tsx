import {
  Link,
  Outlet,
  type LinkProps,
  useLocation,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  BatteryCharging,
  LayoutGrid,
  PackagePlus,
  MapPin,
  ArrowLeftRight,
  LogOut,
  ChevronRight,
  KeyRound,
  ShieldCheck,
  FileCheck,
  Undo2,
  Wrench,
  Trash2,
  ListChecks,
  Coins,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { snapshotOptions } from "./queries";
import type { ReactNode } from "react";
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <BatteryCharging size={23} />
      </span>
      <span>
        Shared Battery<small>UNIVERSITY WELFARE</small>
      </span>
    </div>
  );
}
export function Workspace() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const loc = useLocation();
  const router = useRouter();
  const navigate = useNavigate();
  const admin = data.user.role === "administrator";
  const applicant = data.user.approval_status !== "Approved";
  const inventory = { to: "/inventory" as const, label: "View Inventory", icon: LayoutGrid };
  const application = { to: "/application" as const, label: "View Application", icon: FileCheck };
  const password = { to: "/change-password" as const, label: "Change Password", icon: KeyRound };
  type Entry =
    | { to: NonNullable<LinkProps["to"]>; label: string; icon: typeof LayoutGrid }
    | { group: string };
  const nav: Entry[] = admin
    ? [
        inventory,
        { to: "/register-battery", label: "Register Battery", icon: PackagePlus },
        { to: "/stations", label: "Manage Stations", icon: MapPin },
        { to: "/approvals", label: "Approve Sign-Up", icon: FileCheck },
        { group: "Battery Operations" },
        { to: "/maintenance", label: "Battery Maintenance", icon: Wrench },
        { to: "/disposal", label: "Dispose Battery", icon: Trash2 },
        { to: "/relocate-battery", label: "Relocate Battery", icon: ArrowLeftRight },
        { group: "Rental & Compensation" },
        { to: "/rental-status", label: "View Rental Status", icon: ListChecks },
        { to: "/compensation", label: "Confirm Compensation", icon: Coins },
        password,
      ]
    : applicant
      ? [application]
      : [inventory, { to: "/return", label: "Return Battery", icon: Undo2 }, application, password];
  const links = nav.filter((n): n is Extract<Entry, { to: string }> => "to" in n);
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link to="/" className="brand-link">
          <Brand />
        </Link>
        <div className="workspace-role">
          <ShieldCheck size={14} />
          {admin ? "Administrator" : "Student"}
        </div>
        <nav>
          {nav.map((n) =>
            "group" in n ? (
              <span key={n.group} className="nav-group">
                {n.group}
              </span>
            ) : (
              <Button
                key={n.to}
                asChild
                variant={loc.pathname === n.to ? "secondary" : "ghost"}
                className="nav-item"
              >
                <Link to={n.to}>
                  <n.icon />
                  <span>{n.label}</span>
                  {loc.pathname === n.to && <ChevronRight className="nav-chevron" />}
                </Link>
              </Button>
            ),
          )}
          <Button
            variant="ghost"
            className="nav-item mobile-logout"
            onClick={async () => {
              await supabase.auth.signOut();
              router.clearCache();
              await navigate({ to: "/" });
            }}
          >
            <LogOut />
            <span>Log Out</span>
          </Button>
        </nav>
        <div className="sidebar-bottom">
          <div className="account-avatar">
            {data.user.user_name
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="account-label">
            <strong>{data.user.user_name}</strong>
            <small>{data.user.user_id}</small>
          </div>
          <Button
            aria-label="Log Out"
            title="Log Out"
            variant="ghost"
            size="icon"
            onClick={async () => {
              await supabase.auth.signOut();
              router.clearCache();
              await navigate({ to: "/" });
            }}
          >
            <LogOut />
          </Button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span>
            Campus battery program <ChevronRight size={13} />
            <strong>{links.find((n) => n.to === loc.pathname)?.label ?? "Overview"}</strong>
          </span>
          <span className="topbar-tag">
            <i />
            Live inventory
          </span>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
        <footer className="workspace-footer">
          <span>Shared Battery · Student Welfare</span>
          <span>Korea Standard Time · UTC+9</span>
        </footer>
      </div>
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Status({ status }: { status: string }) {
  return (
    <span className={`status status-${status.toLowerCase().replaceAll(" ", "-")}`}>
      <i />
      {status}
    </span>
  );
}
