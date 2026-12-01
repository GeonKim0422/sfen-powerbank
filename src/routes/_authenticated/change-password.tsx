import { createFileRoute } from "@tanstack/react-router";
import { ChangePassword } from "@/features/battery/application-screens";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/change-password")({
  beforeLoad: () => authorizeScreen({ data: { screen: "change-password" } }),
  head: () => pageMeta("Change Password"),
  component: ChangePassword,
});
