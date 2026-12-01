import { queryOptions } from "@tanstack/react-query";
import { snapshot } from "./api.functions";
export const snapshotOptions = () =>
  queryOptions({
    queryKey: ["battery-snapshot"],
    queryFn: () => snapshot(),
    staleTime: 0,
    retry: false,
  });
