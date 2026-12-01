import { createFileRoute } from "@tanstack/react-router";
import { Application } from "@/features/battery/application-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/application")({
  beforeLoad: () => authorizeScreen({ data: { screen: "application" } }),
  head: () => pageMeta("View Application"),
  component: Application,
});
