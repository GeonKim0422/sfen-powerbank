import { createFileRoute } from "@tanstack/react-router";
import { Inventory } from "@/features/battery/inventory-screen";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/inventory")({
  beforeLoad: () => authorizeScreen({ data: { screen: "inventory" } }),
  head: () => pageMeta("View Inventory"),
  component: Inventory,
});
