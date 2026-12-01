import { createFileRoute } from "@tanstack/react-router";
import { RentalStatus } from "@/features/battery/operations-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/rental-status")({
  beforeLoad: () => authorizeScreen({ data: { screen: "rental-status" } }),
  head: () => pageMeta("View Rental Status"),
  component: RentalStatus,
});
