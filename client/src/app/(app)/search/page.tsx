"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search as SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Screen } from "@/components/ui/screen";
import { SubPageHeader } from "@/components/ui/sub-page-header";
import { useDebounce } from "@/hooks/use-debounce";
import { useSearchUsers } from "@/features/users/hooks/useSearch";
import { useCreateConversation } from "@/features/conversations/hooks/useCreateConversation";
import { SearchResults } from "./search-results";

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 250);
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const createConversation = useCreateConversation();

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const {
    data: users,
    isLoading,
    isError,
  } = useSearchUsers(debouncedQuery, 1, 10);

  const handleStartChat = (userId: string) => {
    if (createConversation.isPending) return;
    setCreatingId(userId);
    createConversation.mutate(userId, {
      onSettled: () => setCreatingId(null),
    });
  };

  const showResults = debouncedQuery.trim().length >= 3;
  const isEmpty =
    showResults && !isLoading && !isError && (!users || users.length === 0);

  return (
    <Screen>
      <SubPageHeader onBack={() => router.push("/chats")}>
        <div className="bg-muted focus-within:ring-ring focus-within:ring-offset-background flex min-h-11 flex-1 items-center gap-2 rounded-lg px-3 focus-within:ring-2 focus-within:ring-offset-2">
          <SearchIcon className="text-muted-foreground h-5 w-5 shrink-0" />
          <Input
            ref={searchInputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people"
            aria-label="Search people"
            className="border-none bg-transparent px-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </SubPageHeader>

      <SearchResults
        query={query}
        showResults={showResults}
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        users={users}
        creatingId={creatingId}
        createPending={createConversation.isPending}
        onStartChat={handleStartChat}
      />
    </Screen>
  );
}
