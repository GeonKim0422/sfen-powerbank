import { useState } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RotateCcw, Pencil, ArrowRight, BatteryCharging, MapPin } from "lucide-react";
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
import { foundation } from "./api.functions";
import { snapshotOptions } from "./queries";
import { Field, PageHeading, Status } from "./layout";
import type { Station } from "./types";
export function useAction() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    run: async (
      action: Parameters<typeof foundation>[0]["data"]["action"],
      p: Record<string, string | number>,
      onDone?: () => void,
    ) => {
      setBusy(true);
      try {
        const result = await foundation({ data: { action, p } });
        toast.success(result.message);
        await qc.invalidateQueries({ queryKey: ["battery-snapshot"] });
        onDone?.();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "operation failed, try again");
      } finally {
        setBusy(false);
      }
    },
  };
}
export function Stations() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const [edit, setEdit] = useState<Station | null>(null);
  const [form, setForm] = useState(false);
  const [reset, setReset] = useState(false);
  const { busy, run } = useAction();
  return (
    <>
      <PageHeading
        eyebrow="STATION OPERATIONS"
        title="Manage Stations"
        description="Campus stations and their occupied slots."
        action={
          <Button
            onClick={() => {
              setEdit(null);
              setForm(true);
            }}
          >
            <Plus />
            Register Station
          </Button>
        }
      />
      <div className="summary-strip">
        <div>
          <span>Stations</span>
          <strong>{data.stations.length.toString().padStart(2, "0")}</strong>
        </div>
        <div>
          <span>Total slots</span>
          <strong>{data.stations.reduce((a, s) => a + s.slot_capacity, 0)}</strong>
        </div>
        <div>
          <span>Occupied slots</span>
          <strong>{data.stations.reduce((a, s) => a + s.occupancy, 0)}</strong>
        </div>
        <div>
          <span>Free slots</span>
          <strong>{data.stations.reduce((a, s) => a + s.slot_capacity - s.occupancy, 0)}</strong>
        </div>
      </div>
      <div className="section-title">
        <h2>All stations</h2>
        <span>{data.stations.length} stations</span>
      </div>
      <div className="station-grid">
        {data.stations.map((s) => (
          <article className="station-card" key={s.station_id}>
            <div className="station-card-top">
              <span className="station-icon">
                <MapPin size={21} />
              </span>
              <span className="mono">{s.station_id}</span>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit ${s.station_id}`}
                onClick={() => {
                  setEdit(s);
                  setForm(true);
                }}
              >
                <Pencil />
              </Button>
            </div>
            <h2>{s.station_name}</h2>
            <p>{s.location}</p>
            <div className="slot-grid">
              {Array.from({ length: s.slot_capacity }, (_, i) => (
                <span key={i} className={i < s.occupancy ? "slot occupied" : "slot"}>
                  <BatteryCharging size={18} />
                </span>
              ))}
            </div>
            <div className="station-card-bottom">
              <span>
                <strong>{s.occupancy}</strong> / {s.slot_capacity} occupied
              </span>
              <span className="free-count">{s.slot_capacity - s.occupancy} free slots</span>
            </div>
          </article>
        ))}
      </div>
      {data.stations.length === 0 && <p className="empty-notice">No stations registered.</p>}
      <section className="reset-band">
        <div>
          <h3>Reset to Seed</h3>
          <p>Restore the initial stations, batteries, rentals, and settings.</p>
        </div>
        <Button variant="outline" onClick={() => setReset(true)}>
          <RotateCcw />
          Reset to Seed
        </Button>
      </section>
      <Dialog open={form} onOpenChange={setForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{edit ? "Edit Station" : "Register Station"}</DialogTitle>
            <DialogDescription>Station details</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run(
                edit ? "station_edit" : "station_create",
                {
                  station_id: edit?.station_id ?? "",
                  station_name: String(f.get("station_name")),
                  location: String(f.get("location")),
                  slot_capacity: Number(f.get("slot_capacity")),
                },
                () => setForm(false),
              );
            }}
            className="form-stack"
          >
            <Field label="Station name">
              <input name="station_name" defaultValue={edit?.station_name} required />
            </Field>
            <Field label="Location">
              <input name="location" defaultValue={edit?.location} required />
            </Field>
            <Field label="Slot capacity">
              <input
                name="slot_capacity"
                type="number"
                min="1"
                defaultValue={edit?.slot_capacity ?? 1}
                required
              />
            </Field>
            <Button disabled={busy} type="submit">
              {edit ? "Save Changes" : "Register"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={reset} onOpenChange={setReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to Seed</DialogTitle>
            <DialogDescription>
              This restores all stations, batteries, rentals, status history, and settings to the
              seed data. Rentals, loss reports, compensation records, and usage restrictions created
              after the seed are removed. All accounts, passwords, applications, and certificate
              files are kept. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReset(false)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={() => void run("reset", {}, () => setReset(false))}>
              Confirm Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function RegisterBattery() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const { busy, run } = useAction();
  return (
    <>
      <PageHeading eyebrow="BATTERY OPERATIONS" title="Register Battery" />
      <form
        className="operation-form"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          void run(
            "register",
            {
              battery_id: String(f.get("battery_id")),
              model_name: String(f.get("model_name")),
              capacity: Number(f.get("capacity")),
              cycle_life: Number(f.get("cycle_life")),
              station_id: String(f.get("station_id")),
            },
            () => form.reset(),
          );
        }}
      >
        <div className="form-grid">
          <Field label="Serial number">
            <input name="battery_id" required />
          </Field>
          <Field label="Model name">
            <input name="model_name" required />
          </Field>
          <Field label="Capacity (mAh)">
            <input name="capacity" type="number" min="1" required />
          </Field>
          <Field label="Cycle life (cycles)">
            <input name="cycle_life" type="number" min="1" required />
          </Field>
        </div>
        <Field label="Station">
          <select name="station_id" required defaultValue="">
            <option value="" disabled>
              Select station
            </option>
            {data.stations.map((s) => (
              <option key={s.station_id} value={s.station_id}>
                {s.station_id} {s.station_name} ({s.occupancy}/{s.slot_capacity})
              </option>
            ))}
          </select>
        </Field>
        <div className="form-actions">
          <Button type="submit" disabled={busy}>
            <Plus />
            Register
          </Button>
        </div>
      </form>
    </>
  );
}
function RelocationRow({ station, full }: { station: Station; full: boolean }) {
  const { data } = useSuspenseQuery(snapshotOptions());
  const [other, setOther] = useState("");
  const [battery, setBattery] = useState("");
  const { busy, run } = useAction();
  const options = data.stations
    .filter(
      (s) =>
        s.station_id !== station.station_id &&
        (full ? s.occupancy < s.slot_capacity : s.occupancy >= 1),
    )
    .sort((a, b) => (full ? a.occupancy - b.occupancy : b.occupancy - a.occupancy));
  const departure = full ? station.station_id : other;
  const batteries = data.batteries.filter(
    (b) =>
      b.station_id === departure && ["Available", "Charging", "UnderRepair"].includes(b.status),
  );
  return (
    <div className="relocation-row">
      <strong>
        {station.station_id} {station.station_name} ({station.occupancy}/{station.slot_capacity})
      </strong>
      <Field label={full ? "Destination" : "Departure"}>
        <select
          value={other}
          onChange={(e) => {
            setOther(e.target.value);
            setBattery("");
          }}
        >
          <option value="">Select station</option>
          {options.map((s) => (
            <option key={s.station_id} value={s.station_id}>
              {s.station_id} {s.station_name} ({s.occupancy}/{s.slot_capacity})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Battery">
        <select value={battery} onChange={(e) => setBattery(e.target.value)}>
          <option value="">Select battery</option>
          {batteries.map((b) => (
            <option key={b.battery_id} value={b.battery_id}>
              {b.battery_id} ({b.status})
            </option>
          ))}
        </select>
      </Field>
      <Button
        disabled={busy || !other || !battery}
        onClick={() =>
          void run(
            "relocate",
            { battery_id: battery, departure, destination: full ? other : station.station_id },
            () => {
              setBattery("");
              setOther("");
            },
          )
        }
      >
        Move
        <ArrowRight />
      </Button>
    </div>
  );
}
export function Relocate() {
  const { data } = useSuspenseQuery(snapshotOptions());
  const full = data.stations.filter((s) => s.occupancy === s.slot_capacity);
  const empty = data.stations.filter((s) => s.occupancy === 0);
  return (
    <>
      <PageHeading eyebrow="BATTERY OPERATIONS" title="Relocate Battery" />
      <section className="list-section">
        <div className="section-title">
          <h2>Full stations</h2>
          <span>{full.length}</span>
        </div>
        {full.map((s) => (
          <RelocationRow key={s.station_id} station={s} full />
        ))}
        {!full.length && <p className="empty-notice">No full stations.</p>}
      </section>
      <section className="list-section">
        <div className="section-title">
          <h2>Empty stations</h2>
          <span>{empty.length}</span>
        </div>
        {empty.map((s) => (
          <RelocationRow key={s.station_id} station={s} full={false} />
        ))}
        {!empty.length && <p className="empty-notice">No empty stations.</p>}
      </section>
      {!full.length && !empty.length && <p className="empty-notice">nothing to resolve</p>}
    </>
  );
}
