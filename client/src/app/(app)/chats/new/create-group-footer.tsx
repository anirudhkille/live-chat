"use client";

import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

type CreateGroupFooterProps = {
  canCreate: boolean;
  isPending: boolean;
  onCreate: () => void;
};

export function CreateGroupFooter({
  canCreate,
  isPending,
  onCreate,
}: CreateGroupFooterProps) {
  return (
    <div className="border-border bg-card/50 border-t p-4">
      <Button
        className="w-full"
        disabled={!canCreate || isPending}
        onClick={onCreate}
      >
        {isPending ? <Spinner size="sm" /> : "Create group"}
      </Button>
      {!canCreate && (
        <p className="text-muted-foreground mt-2 text-center text-sm">
          Pick at least 2 people and a group name
        </p>
      )}
    </div>
  );
}
