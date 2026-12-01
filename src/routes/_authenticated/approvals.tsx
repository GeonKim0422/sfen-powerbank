import { createFileRoute } from "@tanstack/react-router";
import { Approvals } from "@/features/battery/application-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/approvals")({
  beforeLoad: () => authorizeScreen({ data: { screen: "approvals" } }),
  head: () => pageMeta("Approve Sign-Up"),
  component: Approvals,
});
