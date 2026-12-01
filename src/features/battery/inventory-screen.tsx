import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, BatteryCharging } from "lucide-react";
import { snapshotOptions } from "./queries";
import { PageHeading } from "./layout";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
export function Inventory() {
  const { data } = useSuspenseQuery(snapshotOptions());
  return (
    <>
      <PageHeading
        eyebrow="CAMPUS OVERVIEW"
        title="View Inventory"
        description="Available batteries across campus stations."
      />
      <div className="station-grid">
        {data.stations.map((s) => {
          const content = (
            <>
              <div className="station-card-top">
                <span className="station-icon">
                  <MapPin />
                </span>
                <span className="mono">{s.station_id}</span>
              </div>
              <h2>{s.station_name}</h2>
              <p>{s.location}</p>
              <div className="inventory-count">{s.available.toString().padStart(2, "0")}</div>
              <span className="text-muted-foreground text-xs">
                {s.available === 0 ? "Out of Stock" : "Available batteries"}
              </span>
              <div className="inventory-meta">
                <small className="flex items-center gap-2">
                  <BatteryCharging size={16} />
                  {s.charging} Charging · reference only
                </small>
                {data.user.role === "user" && <ArrowUpRight size={17} />}
              </div>
            </>
          );
          return data.user.role === "user" ? (
            <Link
              className="station-card station-action"
              key={s.station_id}
              to="/rent"
              search={{ station: s.station_id }}
              aria-label={`Rent at ${s.station_name}`}
            >
              {content}
            </Link>
          ) : (
            <article className="station-card" key={s.station_id}>
              {content}
            </article>
          );
        })}
      </div>
      {!data.stations.length && <p className="empty-notice">No stations registered.</p>}
    </>
  );
}
