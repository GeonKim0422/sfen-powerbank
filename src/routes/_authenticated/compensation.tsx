import { createFileRoute } from "@tanstack/react-router";
import { Compensation } from "@/features/battery/operations-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/compensation")({
  beforeLoad: () => authorizeScreen({ data: { screen: "compensation" } }),
  head: () => pageMeta("Confirm Compensation"),
  component: Compensation,
});
