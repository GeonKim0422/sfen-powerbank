import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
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
import { PageHeading } from "./layout";
import { snapshotOptions } from "./queries";
import { rentBattery } from "./rental.functions";
export const formatDate = (s: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(s));
export function Rent() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const { station } = useSearch({ from: "/_authenticated/rent" });
  const s = data.stations.find((s) => s.station_id === station);
  const batteries = data.batteries.filter(
    (b) => b.status === "Available" && b.station_id === station,
  );
  const [bid, setBid] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof rentBattery>> | null>(null);
  const qc = useQueryClient();
  return (
    <>
      <Button asChild variant="ghost" className="mb-5">
        <Link to="/inventory">
          <ArrowLeft />
          View Inventory
        </Link>
      </Button>
      <PageHeading
        eyebrow={station || "STATION INVENTORY"}
        title="Rent Battery"
        description={s?.station_name ?? ""}
      />
      {batteries.length ? (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Battery</th>
                  <th>Capacity (mAh)</th>
                </tr>
              </thead>
              <tbody>
                {batteries.map((b) => (
                  <tr key={b.battery_id} className={b.battery_id === bid ? "selected-row" : ""}>
                    <td>
                      <label className="row-choice">
                        <input
                          type="radio"
                          name="battery"
                          value={b.battery_id}
                          checked={b.battery_id === bid}
                          onChange={() => setBid(b.battery_id)}
                        />
                        <span className="mono">{b.battery_id}</span>
                      </label>
                    </td>
                    <td>{b.capacity.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="form-actions">
            <Button
              disabled={busy || !bid}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await rentBattery({ data: { bid, sid: station } });
                  setResult(r);
                  await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "rental failed");
                  await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
                  setBid("");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Rent
              <ArrowRight />
            </Button>
          </div>
        </>
      ) : (
        <p className="empty-notice">no inventory, view another station</p>
      )}
      <Dialog open={!!result} onOpenChange={() => setResult(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <Check className="inline mr-2" size={20} />
              Battery rented
            </DialogTitle>
            <DialogDescription>Rental completed.</DialogDescription>
          </DialogHeader>
          {result && (
            <div className="detail-grid">
              {[
                ["Battery", result.battery_id],
                ["Rental station", s?.station_name ?? result.station_id],
                ["Rental time", formatDate(result.rental_time)],
                ["Rental period", `${result.rental_period_days} days`],
              ].map(([l, v]) => (
                <div className="detail-item" key={l}>
                  <span>{l}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setResult(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
