import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PageHeading, Field, Status } from "./layout";
import { snapshotOptions } from "./queries";
import { formatDate } from "./rent-screen";
import { returnBattery, type ReturnResult } from "./return.functions";
export function Return() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const rental = data.rentals.find(
    (r) => !r.return_time && ["Rented", "Overdue"].includes(r.status),
  );
  const [station, setStation] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnResult | null>(null);
  const qc = useQueryClient();
  return (
    <>
      <PageHeading eyebrow="YOUR RENTAL" title="Return Battery" />
      {rental ? (
        <div className="operation-form">
          <div className="detail-grid">
            {[
              ["Battery", rental.battery_id],
              ["Rental time", formatDate(rental.rental_time)],
              ["Rental days", `${rental.rental_days} days`],
              ["Rental period", `${data.settings.rental_period_days} days`],
            ].map(([l, v]) => (
              <div key={l} className="detail-item">
                <span>{l}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div>
            <Status status={rental.status} />
          </div>
          <Field label="Return station">
            <select value={station} onChange={(e) => setStation(e.target.value)}>
              <option value="">Select station</option>
              {data.stations.map((s) => (
                <option
                  key={s.station_id}
                  value={s.station_id}
                  disabled={s.occupancy >= s.slot_capacity}
                >
                  {s.station_id} {s.station_name} —{" "}
                  {s.occupancy >= s.slot_capacity
                    ? "full"
                    : `${s.slot_capacity - s.occupancy} free slots`}
                </option>
              ))}
            </select>
          </Field>
          <div className="form-actions">
            <Button
              disabled={busy || !station}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await returnBattery({ data: { sid: station } });
                  if (r.status !== "Charging" || r.suspended_until) {
                    setResult(r);
                  } else {
                    toast.success(r.message);
                    await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
                    setStation("");
                  }
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "return failed, try again");
                  await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
                } finally {
                  setBusy(false);
                }
              }}
            >
              Return
              <ArrowRight />
            </Button>
          </div>
          <div className="lost-link">
            <Button asChild variant="outline" size="sm">
              <Link to="/report-lost">Report Lost</Link>
            </Button>
            <span>Station selection is not required when reporting a lost battery.</span>
          </div>
        </div>
      ) : (
        <p className="empty-notice">no battery on rental</p>
      )}
      <Dialog
        open={!!result}
        onOpenChange={async (open) => {
          if (!open) {
            setResult(null);
            setStation("");
            await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Return result</DialogTitle>
            <DialogDescription>Battery return completed.</DialogDescription>
          </DialogHeader>
          {result && (
            <div className="result-list">
              {result.status === "UnderRepair" && (
                <p>failure determined · {result.compensation_amount.toLocaleString()} KRW</p>
              )}
              {result.status === "Disposed" && <p>cycle life reached</p>}
              {result.suspended_until && (
                <p>Usage restriction until {formatDate(result.suspended_until)}</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              onClick={async () => {
                setResult(null);
                setStation("");
                await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
