import { createFileRoute } from "@tanstack/react-router";
import { Return } from "@/features/battery/return-screen";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/return")({
  beforeLoad: () => authorizeScreen({ data: { screen: "return" } }),
  head: () => pageMeta("Return Battery"),
  component: Return,
});
