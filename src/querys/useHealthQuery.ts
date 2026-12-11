"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchHealthStatus } from "@/apis/health";

export function useHealthQuery() {
  return useQuery({
    queryKey: ["system-health"],
    queryFn: fetchHealthStatus,
    retry: false,
    refetchInterval: 30_000,
  });
}
