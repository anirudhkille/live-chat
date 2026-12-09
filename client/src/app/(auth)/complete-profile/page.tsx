"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import AuthLayout from "@/features/auth/components/auth-layout";
import { CompleteProfileForm } from "@/features/auth/components/complete-profile-form";
import { normalizeUser, type ApiResponse } from "@/types/api";
import { useAuthStore } from "@/store/auth-store";

function CompleteProfileInner() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    // A persisted user without a token means SessionBootstrap is still
    // exchanging the refresh cookie; redirecting here would bounce a
    // reloading user to the login page.
    if (hasHydrated && !token && !user) router.replace("/login");
  }, [hasHydrated, token, user, router]);

  if (!hasHydrated || (!token && user)) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!token) return null;

  const handleSuccess = (result: ApiResponse<{ user: unknown }>) => {
    const updatedUser = normalizeUser(result.data.user);
    if (updatedUser) setUser(updatedUser);
    router.replace("/chats");
  };

  return (
    <AuthLayout
      title="Complete your profile"
      description="Pick a name your friends will see"
    >
      <CompleteProfileForm onSuccess={handleSuccess} />
    </AuthLayout>
  );
}

export default function CompleteProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <CompleteProfileInner />
    </Suspense>
  );
}
