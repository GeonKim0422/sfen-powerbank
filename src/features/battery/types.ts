export type User = {
  user_id: string;
  user_name: string;
  role: "user" | "administrator";
  approval_status: "Pending" | "Approved" | "Rejected";
  user_status: "Enrolled" | "Graduated" | null;
  eligibility_status: boolean;
  graduation_year: number | null;
  suspended_until: string | null;
  certificate_file: string | null;
  rejection_reason: string | null;
};
export type Station = {
  station_id: string;
  station_name: string;
  location: string;
  slot_capacity: number;
  occupancy: number;
  available: number;
  charging: number;
};
export type Battery = {
  battery_id: string;
  model_name: string;
  capacity: number;
  cycle_life: number;
  used_count: number;
  status: string;
  station_id: string;
  current_charge: number;
  charge_started_at: string;
  disposal_confirmed_at: string | null;
  reason?: string;
  failure_time?: string;
};
export type Rental = {
  rental_id: string;
  user_id: string;
  battery_id: string;
  rental_station_id: string;
  rental_time: string;
  return_station_id: string | null;
  return_time: string | null;
  penalty_type: string | null;
  compensation_multiplier: number;
  compensation_confirmed_at: string | null;
  rental_days: number;
  overdue_days: number;
  status: string;
  compensation_amount: number;
};
export type Snapshot = {
  user: User;
  stations: Station[];
  batteries: Battery[];
  rentals: Rental[];
  applications: User[];
  settings: { rental_period_days: number; battery_unit_price: number; time_scale: number };
  now: string;
};
export const pageMeta = (name: string) => ({
  meta: [
    { title: `${name} | Shared Battery` },
    { name: "description", content: `${name} for the university shared battery welfare program.` },
    { property: "og:title", content: `${name} | Shared Battery` },
    {
      property: "og:description",
      content: `${name} for the university shared battery welfare program.`,
    },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
