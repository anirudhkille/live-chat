"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { E2EKeyGate } from "@/features/e2e/components/e2e-key-gate";
import { CallProvider } from "@/features/calls/call-provider";
import { useAuth } from "@/hooks/use-auth";
import { socket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth-store";

/**
 * Client-side auth gate for the protected segment. The refresh cookie lives
 * on the API origin so Next middleware can't read it - session checks happen
 * here against the hydrated zustand store instead.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { token, user, hasHydrated, isRestoring } = useAuth();
  const userId = user?.id ?? null;
  const hasToken = Boolean(token);
  const hasConnectedRef = useRef(false);

  useEffect(() => {
    if (!hasHydrated || isRestoring) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (!user?.name) {
      router.replace("/complete-profile");
    }
  }, [router, token, user, hasHydrated, isRestoring]);

  // Connect for the lifetime of the signed-in user only. A token refresh
  // changes `token` but not `userId` or `hasToken`, so it must not tear down
  // live rooms. Restoring a token after reload flips `hasToken` and connects.
  useEffect(() => {
    if (!hasHydrated || !userId || !hasToken) return;

    const currentToken = useAuthStore.getState().token;
    if (!currentToken) return;

    socket.auth = { token: currentToken };
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [hasHydrated, userId, hasToken]);

  // Keep the handshake credentials fresh without reconnecting.
  useEffect(() => {
    if (!token) return;
    socket.auth = { token };
  }, [token]);

  // Events emitted while the socket was down are lost. Refetch active queries
  // after a reconnect so the UI catches up with what it missed.
  useEffect(() => {
    const handleConnect = () => {
      if (hasConnectedRef.current) {
        void queryClient.invalidateQueries();
      }
      hasConnectedRef.current = true;
    };

    socket.on("connect", handleConnect);
    return () => {
      socket.off("connect", handleConnect);
    };
  }, [queryClient]);

  // A join rejection (removed from a group, lost access to a conversation)
  // otherwise looks like an empty chat. Surface the server's reason.
  useEffect(() => {
    const handleConversationError = (payload?: { message?: string }) => {
      toast.error(
        payload?.message ?? "You no longer have access to this conversation"
      );
    };

    socket.on("conversation-error", handleConversationError);
    return () => {
      socket.off("conversation-error", handleConversationError);
    };
  }, []);

  if (!hasHydrated || isRestoring || !token || !user?.name) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <E2EKeyGate />
      <CallProvider>{children}</CallProvider>
    </>
  );
}
