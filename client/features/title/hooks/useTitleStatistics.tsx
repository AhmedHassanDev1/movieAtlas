"use client";

import { getTitleStat } from "@/features/Interactions/api/interactions";
import useAuth from "@/hooks/useAuth";
import useHydrated from "@/hooks/useHydrated";
import { useQuery } from "@tanstack/react-query";

function useTitleStatistics(titleId: string) {
  const hydrated = useHydrated();
  const { data: user, isLoading: authLoading } = useAuth();

  const isEnabled =
    Boolean(user?.id) &&
    typeof titleId === "string" &&
    titleId.length > 0 &&
    !authLoading;

  const query = useQuery({
    queryFn: () => getTitleStat(titleId),
    queryKey: ["title-stat", titleId],
    enabled: isEnabled,
    refetchOnWindowFocus: false,
  });
  // loading until the session is known, so an early click is not treated as a guest's
  return { data: hydrated ? query.data : undefined, isLoading: hydrated && (authLoading || query.isLoading) };
}

export default useTitleStatistics;