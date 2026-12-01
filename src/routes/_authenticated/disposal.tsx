import { createFileRoute } from "@tanstack/react-router";
import { Disposal } from "@/features/battery/operations-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/disposal")({
  beforeLoad: () => authorizeScreen({ data: { screen: "disposal" } }),
  head: () => pageMeta("Dispose Battery"),
  component: Disposal,
});
