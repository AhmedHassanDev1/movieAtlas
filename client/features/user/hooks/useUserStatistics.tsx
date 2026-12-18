import { useQuery } from "@tanstack/react-query";
import { GetMe } from "../api/client";
import useHydrated from "@/hooks/useHydrated";
import { GetProfileStatistics } from "@/features/Interactions/api/interactions";

function useUserStatistics(userId:string) {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["user profile statistics", userId],
    queryFn: ()=>GetProfileStatistics(userId),
    enabled:!!userId,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
  return { data: hydrated ? query.data : undefined };
}

export default useUserStatistics;