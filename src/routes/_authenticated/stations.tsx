import { authorizeScreen } from "@/features/battery/api.functions";
import { createFileRoute } from "@tanstack/react-router";
import { Stations } from "@/features/battery/foundation-screens";
import { pageMeta } from "@/features/battery/types";
export const Route = createFileRoute("/_authenticated/stations")({
  beforeLoad: () => authorizeScreen({ data: { screen: "stations" } }),
  head: () => pageMeta("Manage Stations"),
  component: Stations,
});
