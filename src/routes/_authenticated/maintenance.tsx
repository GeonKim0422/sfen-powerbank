import { createFileRoute } from "@tanstack/react-router";
import { Maintenance } from "@/features/battery/operations-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/maintenance")({
  beforeLoad: () => authorizeScreen({ data: { screen: "maintenance" } }),
  head: () => pageMeta("Battery Maintenance"),
  component: Maintenance,
});
