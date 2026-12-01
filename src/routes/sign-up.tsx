import { createFileRoute } from "@tanstack/react-router";
import { SignUp } from "@/features/battery/application-screens";
import { pageMeta } from "@/features/battery/types";
export const Route = createFileRoute("/sign-up")({
  head: () => pageMeta("Sign Up"),
  component: SignUp,
});
