import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PageHeading, Status } from "./layout";
import { snapshotOptions } from "./queries";
import { formatDate } from "./rent-screen";
import { maintain, confirmCompensation, reportLost } from "./operations.functions";
import type { Snapshot } from "./types";
const STATES = [
  "Charging",
  "Available",
  "Rented",
  "Overdue",
  "Lost",
  "UnderRepair",
  "Disposed",
] as const;
const krw = (n: number) => `${n.toLocaleString("en-US")} KRW`;
function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
}
function ActionButton({ label, run }: { label: string; run: () => Promise<{ message: string }> }) {
  const [busy, setBusy] = useState(false);
  const refresh = useRefresh();
  return (
    <Button
      size="sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const r = await run();
          toast.success(r.message);
        } catch (e) {
          toast.error(e instanceof Error ? e.message : "request failed, try again");
        } finally {
          await refresh();
          setBusy(false);
        }
      }}
    >
      {label}
    </Button>
  );
}
function Table({
  head,
  rows,
  empty,
}: {
  head: string[];
  rows: React.ReactNode[][];
  empty: string;
}) {
  if (!rows.length) return <p className="empty-notice">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Maintenance() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const repair = data.batteries.filter((b) => b.status === "UnderRepair");
  const collect = data.batteries.filter(
    (b) =>
      b.status === "Disposed" && b.reason === "Cycle life exhausted" && !b.disposal_confirmed_at,
  );
  return (
    <>
      <PageHeading eyebrow="BATTERY OPERATIONS" title="Battery Maintenance" />
      <div className="state-counts">
        {STATES.map((s) => (
          <div key={s} className="detail-item" data-testid={`count-${s}`}>
            <span>{s}</span>
            <strong>{data.batteries.filter((b) => b.status === s).length}</strong>
          </div>
        ))}
      </div>
      <h2 className="section-title">Under repair</h2>
      <Table
        head={["Battery", "Station", "Failure time", "Reason", ""]}
        empty="No batteries under repair."
        rows={repair.map((b) => [
          <span className="mono">{b.battery_id}</span>,
          b.station_id,
          b.failure_time ? formatDate(b.failure_time) : "—",
          b.reason ?? "—",
          <ActionButton
            label="Process Repair"
            run={() => maintain({ data: { action: "repair", bid: b.battery_id } })}
          />,
        ])}
      />
      <h2 className="section-title">Awaiting collection</h2>
      <Table
        head={["Battery", "Station", "Reason", ""]}
        empty="No batteries awaiting collection."
        rows={collect.map((b) => [
          <span className="mono">{b.battery_id}</span>,
          b.station_id,
          b.reason,
          <ActionButton
            label="Collect"
            run={() => maintain({ data: { action: "collect", bid: b.battery_id } })}
          />,
        ])}
      />
    </>
  );
}
const disposalLabel: Record<string, string> = {
  "Repair failure": "repair failure",
  "Lost report": "loss",
  "Long-term non-return": "long-term non-return",
};
export function Disposal() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const rows = data.batteries.filter(
    (b) =>
      b.status === "Lost" ||
      (b.status === "Disposed" &&
        !b.disposal_confirmed_at &&
        ["Repair failure", "Long-term non-return"].includes(b.reason ?? "")),
  );
  return (
    <>
      <PageHeading eyebrow="BATTERY OPERATIONS" title="Dispose Battery" />
      <Table
        head={["Battery", "Reason", ""]}
        empty="No batteries awaiting disposal."
        rows={rows.map((b) => [
          <span className="mono">{b.battery_id}</span>,
          disposalLabel[b.reason ?? ""] ?? b.reason,
          <ActionButton
            label="Dispose"
            run={() => maintain({ data: { action: "dispose", bid: b.battery_id } })}
          />,
        ])}
      />
    </>
  );
}
export function Compensation() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const rows = data.rentals.filter(
    (r) => r.compensation_multiplier > 0 && !r.compensation_confirmed_at,
  );
  return (
    <>
      <PageHeading eyebrow="RENTAL & COMPENSATION" title="Confirm Compensation" />
      <Table
        head={["Rental", "User", "Battery", "Reason", "Amount", ""]}
        empty="No compensation awaiting confirmation."
        rows={rows.map((r) => [
          <span className="mono text-xs">{r.rental_id}</span>,
          r.user_id,
          r.battery_id,
          r.penalty_type,
          krw(r.compensation_amount),
          <ActionButton
            label="Confirm"
            run={() => confirmCompensation({ data: { rid: r.rental_id } })}
          />,
        ])}
      />
    </>
  );
}
export function RentalStatus() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const rows = data.rentals
    .filter((r) => !r.return_time && ["Rented", "Overdue"].includes(r.status))
    .sort((a, b) => b.rental_days - a.rental_days);
  return (
    <>
      <PageHeading eyebrow="RENTAL & COMPENSATION" title="View Rental Status" />
      <Table
        head={["Rental", "User", "Battery", "Rental days", "Status"]}
        empty="No unreturned rentals."
        rows={rows.map((r) => [
          <span className="mono text-xs">{r.rental_id}</span>,
          r.user_id,
          r.battery_id,
          `${r.rental_days} days`,
          <Status status={r.status} />,
        ])}
      />
    </>
  );
}
export function releaseTime(data: Snapshot, overdue: number) {
  return new Date(
    new Date(data.now).getTime() + (overdue * 86400000) / data.settings.time_scale,
  ).toISOString();
}
export function ReportLost() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const navigate = useNavigate();
  const refresh = useRefresh();
  const rental = data.rentals.find(
    (r) => !r.return_time && ["Rented", "Overdue"].includes(r.status),
  );
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Awaited<ReturnType<typeof reportLost>> | null>(null);
  const amount = data.settings.battery_unit_price;
  const restriction = (od: number, until: string | null) =>
    od > 0 && until ? `${od} days, until ${formatDate(until)}` : "no restriction";
  return (
    <>
      <PageHeading eyebrow="YOUR RENTAL" title="Report Lost Battery" />
      {done ? (
        <div className="operation-form">
          <p>Loss reported for {done.battery_id}.</p>
          <p>Compensation: {krw(done.compensation_amount)}</p>
          <p>Restriction: {restriction(done.overdue_days, done.suspended_until)}</p>
          <div className="form-actions">
            <Button asChild>
              <Link to="/inventory">View Inventory</Link>
            </Button>
          </div>
        </div>
      ) : rental ? (
        <div className="operation-form">
          <div className="detail-grid">
            {[
              ["Battery", rental.battery_id],
              ["Status", rental.status],
              ["Rental days", `${rental.rental_days} days`],
              ["Rental station", rental.rental_station_id],
              ["Compensation", krw(amount)],
              [
                "Usage restriction",
                rental.overdue_days > 0 ? `${rental.overdue_days} days` : "no restriction",
              ],
            ].map(([l, v]) => (
              <div key={l} className="detail-item">
                <span>{l}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="form-actions">
            <Button variant="outline" onClick={() => navigate({ to: "/return" })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => setOpen(true)}>
              Report Lost
            </Button>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm loss report</DialogTitle>
                <DialogDescription>A loss report cannot be undone.</DialogDescription>
              </DialogHeader>
              <div className="result-list">
                <p>Battery: {rental.battery_id}</p>
                <p>Compensation: {krw(amount)}</p>
                <p>
                  Restriction:{" "}
                  {restriction(rental.overdue_days, releaseTime(data, rental.overdue_days))}
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const r = await reportLost();
                      setOpen(false);
                      setDone(r);
                      toast.success(r.message);
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : "request failed, try again");
                    } finally {
                      await refresh();
                      setBusy(false);
                    }
                  }}
                >
                  Confirm report
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ) : (
        <p className="empty-notice">no battery on rental</p>
      )}
    </>
  );
}
