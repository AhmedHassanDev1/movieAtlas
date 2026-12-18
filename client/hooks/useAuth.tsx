import { GetMe } from "@/features/user/api/client"
import { useQuery } from "@tanstack/react-query"
import useHydrated from "./useHydrated"


function useAuth() {
  const hydrated = useHydrated()
  const query = useQuery({
    queryKey: ["me"],
    queryFn: GetMe,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
  return {
    data: hydrated ? query.data : undefined,
    isLoading: hydrated ? query.isLoading : true,
    isSuccess: hydrated && query.isSuccess,
    isError: hydrated && query.isError,
    refetch: query.refetch,
  };
}

export default useAuth;
