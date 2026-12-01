import { createFileRoute } from "@tanstack/react-router";
import { ReportLost } from "@/features/battery/operations-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/report-lost")({
  beforeLoad: () => authorizeScreen({ data: { screen: "report-lost" } }),
  head: () => pageMeta("Report Lost Battery"),
  component: ReportLost,
});
