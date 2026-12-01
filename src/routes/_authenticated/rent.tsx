import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Rent } from "@/features/battery/rent-screen";
import { pageMeta } from "@/features/battery/types";
import { authorizeScreen } from "@/features/battery/api.functions";
export const Route = createFileRoute("/_authenticated/rent")({
  validateSearch: z.object({ station: z.string().default("") }),
  beforeLoad: () => authorizeScreen({ data: { screen: "rent" } }),
  head: () => pageMeta("Rent Battery"),
  component: Rent,
});
