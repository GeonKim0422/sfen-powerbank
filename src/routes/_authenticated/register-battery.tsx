import { authorizeScreen } from "@/features/battery/api.functions";
import { createFileRoute } from "@tanstack/react-router";
import { RegisterBattery } from "@/features/battery/foundation-screens";
import { pageMeta } from "@/features/battery/types";
export const Route = createFileRoute("/_authenticated/register-battery")({
  beforeLoad: () => authorizeScreen({ data: { screen: "register-battery" } }),
  head: () => pageMeta("Register Battery"),
  component: RegisterBattery,
});
