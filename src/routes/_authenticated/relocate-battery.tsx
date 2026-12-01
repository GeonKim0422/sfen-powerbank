import { authorizeScreen } from "@/features/battery/api.functions";
import { createFileRoute } from "@tanstack/react-router";
import { Relocate } from "@/features/battery/foundation-screens";
import { pageMeta } from "@/features/battery/types";
export const Route = createFileRoute("/_authenticated/relocate-battery")({
  beforeLoad: () => authorizeScreen({ data: { screen: "relocate-battery" } }),
  head: () => pageMeta("Relocate Battery"),
  component: Relocate,
});
