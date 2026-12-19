import { useQuery } from "@tanstack/react-query";

import { userApi } from "@/features/users/api/user-api";

export const USER_PREFERENCES_KEY = ["user-preferences"] as const;

export function useUserPreferences() {
  return useQuery({
    queryKey: USER_PREFERENCES_KEY,
    queryFn: userApi.getPreferences,
    staleTime: 5 * 60 * 1000,
  });
}
