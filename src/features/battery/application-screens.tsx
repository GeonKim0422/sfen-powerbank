import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import {
  Upload,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Download,
  Check,
  X,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Brand, Field, PageHeading, Status } from "./layout";
import { apply, approveApplication, changePassword } from "./application.functions";
import { snapshotOptions } from "./queries";
import { validYear, validCertificate, studentFormat } from "./validation";
import { requestCertificate, renderCertificate, CertificateError } from "./certificate";
import { supabase } from "@/integrations/supabase/client";
export function SignUp() {
  const [busy, setBusy] = useState(false);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [year, setYear] = useState<number>();
  useEffect(
    () =>
      setYear(
        Number(
          new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", year: "numeric" }).format(
            new Date(),
          ),
        ),
      ),
    [],
  );
  return (
    <div className="login-page">
      <header className="login-header">
        <Brand />
        <Button variant="ghost" asChild>
          <Link to="/">
            Login
            <ArrowRight />
          </Link>
        </Button>
      </header>
      <main className="login-main">
        <span className="eyebrow">STUDENT APPLICATION</span>
        <h1>Sign Up</h1>
        <form
          className="form-stack mt-7"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const id = String(f.get("user_id"));
            const password = String(f.get("password"));
            const file = f.get("certificate");
            const graduation = Number(f.get("graduation_year"));
            setError("");
            if (!studentFormat(id, password)) {
              setError("invalid format");
              return;
            }
            if (!validYear(graduation, new Date())) {
              setError("graduation year outside the allowed range");
              return;
            }
            if (!(file instanceof File) || !validCertificate(file.size, file.type)) {
              setError("file missing or not allowed");
              return;
            }
            setBusy(true);
            try {
              const bytes = new Uint8Array(await file.arrayBuffer());
              let binary = "";
              for (let i = 0; i < bytes.length; i += 8192)
                binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
              const r = await apply({
                data: {
                  user_id: id,
                  user_name: String(f.get("user_name")),
                  password,
                  graduation_year: graduation,
                  filename: file.name,
                  type: file.type,
                  bytes: btoa(binary),
                },
              });
              toast.success(r.message);
              await navigate({ to: "/" });
            } catch (e) {
              setError(e instanceof Error ? e.message : "application failed, try again");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Student ID">
            <input name="user_id" inputMode="numeric" maxLength={8} required />
          </Field>
          <Field label="Name">
            <input name="user_name" required maxLength={100} />
          </Field>
          <Field label="Password">
            <input
              name="password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
            />
          </Field>
          <Field label="Expected graduation year">
            <input
              name="graduation_year"
              type="number"
              min={year}
              max={year ? year + 6 : undefined}
              required
            />
          </Field>
          <Field label="Certificate of enrollment">
            <input
              name="certificate"
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              required
              onChange={(e) => setFilename(e.target.files?.[0]?.name ?? "")}
            />
            <small className="text-muted-foreground">
              {filename || "PDF, JPG, PNG · 5 MB or less"}
            </small>
          </Field>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            <Upload />
            {busy ? "Submitting…" : "Apply"}
          </Button>
        </form>
      </main>
      <footer className="login-footer">Shared Battery · University Welfare</footer>
    </div>
  );
}
export function Application() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const qc = useQueryClient();
  const u = data.user;
  return (
    <>
      <PageHeading eyebrow="STUDENT ACCOUNT" title="View Application" />
      <div className="application-panel">
        <div className="application-status">
          <Status status={u.approval_status} />
          {u.approval_status === "Rejected" && <p>{u.rejection_reason}</p>}
        </div>
        <div className="detail-grid">
          {[
            ["Student ID", u.user_id],
            ["Name", u.user_name],
            ["Expected graduation year", u.graduation_year],
          ].map(([label, value]) => (
            <div className="detail-item" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className="application-actions">
          <Button
            variant="outline"
            onClick={() => void qc.invalidateQueries({ queryKey: ["battery-snapshot"] })}
          >
            <RefreshCw />
            Refresh Status
          </Button>
          {u.approval_status === "Rejected" && (
            <Button asChild>
              <Link to="/sign-up">
                Reapply
                <ArrowRight />
              </Link>
            </Button>
          )}
          {u.approval_status === "Approved" && (
            <Button asChild>
              <Link to="/inventory">
                Enter Service
                <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
export function ChangePassword() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <PageHeading eyebrow="ACCOUNT SECURITY" title="Change Password" />
      <form
        className="operation-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          setBusy(true);
          try {
            const r = await changePassword({
              data: { current: String(f.get("current")), password: String(f.get("password")) },
            });
            toast.success(r.message);
            form.reset();
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "password change failed, try again");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Current password">
          <input name="current" type="password" autoComplete="current-password" required />
        </Field>
        <Field label="New password">
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>
        <div className="form-actions">
          <Button disabled={busy} type="submit">
            <KeyRound />
            Change Password
          </Button>
        </div>
      </form>
    </>
  );
}
export function Approvals() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [uid, setUid] = useState("");
  const selected = data.applications.find((u) => u.user_id === uid) ?? data.applications[0];
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  async function failure(e: unknown, popup?: Window | null) {
    const message =
      e instanceof Error ? e.message : "preview unavailable, use Open File or Download";
    setError(message);
    toast.error(message);
    if (popup) {
      const p = popup.document.createElement("p");
      p.textContent = message;
      popup.document.body.replaceChildren(p);
    }
    if (e instanceof CertificateError && ["session_expired", "unauthenticated"].includes(e.code)) {
      await supabase.auth.signOut();
      await navigate({ to: "/" });
    }
  }
  useEffect(() => {
    let active = true;
    let clean: (() => void) | undefined;
    const element = container.current;
    if (!selected || !element) return;
    setLoading(true);
    setError("");
    void requestCertificate(selected.user_id)
      .then((blob) => {
        if (!active) return;
        return renderCertificate(blob, element, () => {
          if (active) setLoading(false);
        });
      })
      .then((fn) => {
        clean = fn;
        if (!active) clean?.();
      })
      .catch((e) => {
        if (active) {
          setLoading(false);
          void failure(e);
        }
      });
    return () => {
      active = false;
      clean?.();
    };
  }, [selected?.user_id, selected?.certificate_file]);
  async function process(approve: boolean) {
    if (!selected) return;
    setBusy(true);
    try {
      const r = await approveApplication({ data: { uid: selected.user_id, approve, reason } });
      toast.success(r.message);
      setReason("");
      await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "operation failed, try again");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading eyebrow="STUDENT APPLICATIONS" title="Approve Sign-Up" />
      <div className="review-layout">
        <div>
          <div className="section-title">
            <h2>Pending applications</h2>
            <span>{data.applications.length}</span>
          </div>
          <div className="application-list">
            {data.applications.map((u) => (
              <Button
                className="application-choice"
                variant={selected?.user_id === u.user_id ? "secondary" : "ghost"}
                key={u.user_id}
                onClick={() => {
                  setUid(u.user_id);
                  setReason("");
                }}
              >
                <div>
                  <strong>{u.user_name}</strong>
                  <small>
                    {u.user_id} · {u.approval_status}
                  </small>
                </div>
              </Button>
            ))}
          </div>
        </div>
        <div>
          {selected ? (
            <>
              <div className="detail-grid">
                {[
                  ["Student ID", selected.user_id],
                  ["Name", selected.user_name],
                  ["Expected graduation year", selected.graduation_year],
                ].map(([l, v]) => (
                  <div className="detail-item" key={l}>
                    <span>{l}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <div className="certificate-tools">
                <h3>Certificate Preview</h3>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const popup = window.open("", "_blank");
                      if (!popup) {
                        toast.error("pop-up blocked, allow pop-ups or use Download");
                        return;
                      }
                      popup.document.title = "Certificate of enrollment";
                      const notice = popup.document.createElement("p");
                      notice.textContent = "Loading certificate…";
                      popup.document.body.append(notice);
                      const pages = popup.document.createElement("div");
                      popup.document.body.append(pages);
                      void requestCertificate(selected.user_id)
                        .then((blob) => renderCertificate(blob, pages, () => notice.remove()))
                        .catch((e) => void failure(e, popup));
                    }}
                  >
                    <ExternalLink />
                    Open File
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      void requestCertificate(selected.user_id)
                        .then((blob) => {
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `certificate.${blob.type === "application/pdf" ? "pdf" : blob.type === "image/png" ? "png" : "jpg"}`;
                          a.click();
                          setTimeout(() => URL.revokeObjectURL(url), 30000);
                        })
                        .catch((e) => void failure(e));
                    }}
                  >
                    <Download />
                    Download
                  </Button>
                </div>
              </div>
              {loading && (
                <p className="text-muted-foreground text-xs mb-3">Loading certificate…</p>
              )}
              {error && (
                <p role="alert" className="form-error mb-3">
                  {error}
                </p>
              )}
              <div ref={container} className="certificate-preview" />
              <div className="review-actions">
                <Field label="Rejection reason">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength={2000}
                    rows={3}
                  />
                </Field>
                <div>
                  <Button disabled={busy} onClick={() => void process(true)}>
                    <Check />
                    Approve
                  </Button>
                  <Button variant="outline" disabled={busy} onClick={() => void process(false)}>
                    <X />
                    Reject
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <p className="empty-notice">No pending applications.</p>
          )}
        </div>
      </div>
    </>
  );
}
