import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { userApi } from "@/features/users/api/user-api";

export function useUserSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const queryResult = useQuery({
    queryKey: ["users", "search", debouncedQuery],
    queryFn: () => userApi.search(debouncedQuery),
    enabled: debouncedQuery.length >= 3,
    staleTime: 30_000,
  });

  return { query, setQuery, debouncedQuery, ...queryResult };
}
