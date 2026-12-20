"use client";

import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { ToggleOption } from "@/components/ui/toggle-option";
import {
  useUserPreferences,
  useUpdateUserPreferences,
} from "@/features/users/hooks/useUserPreferences";
import { usePushNotifications } from "@/features/push-notifications/usePushNotifications";
import { getApiErrorMessage, type UserPreferences } from "@/types/api";

type PreferenceKey = keyof UserPreferences;

export function NotificationPreferences() {
  const { data: preferences, isLoading } = useUserPreferences();
  const updatePreferences = useUpdateUserPreferences();
  const {
    supported,
    permission,
    enabled: browserEnabled,
    isLoading: pushLoading,
    enable,
    disable,
  } = usePushNotifications();

  const handlePreferenceChange = (key: PreferenceKey, value: boolean) => {
    if (!preferences) return;
    updatePreferences.mutate({ [key]: value });
  };

  const handlePushChange = async (next: boolean) => {
    if (!preferences) return;
    try {
      if (next) {
        await enable();
        updatePreferences.mutate({ pushNotifications: true });
      } else {
        await disable();
        updatePreferences.mutate({ pushNotifications: false });
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Couldn't update push notifications")
      );
    }
  };

  const pushEnabled = Boolean(browserEnabled && preferences?.pushNotifications);
  const pushBlocked = permission === "denied";

  let pushDescription = "Get notified about new messages when you are offline.";
  if (!supported) {
    pushDescription = "Push notifications aren't supported in this browser.";
  } else if (pushBlocked) {
    pushDescription = "Notifications are blocked in your browser settings.";
  }

  if (isLoading) {
    return <Spinner center size="sm" className="text-muted-foreground" />;
  }

  if (!preferences) {
    return (
      <div
        role="alert"
        className="text-destructive flex flex-1 items-center justify-center p-12 text-center text-sm"
      >
        Could not load preferences.
      </div>
    );
  }

  const busy = updatePreferences.isPending;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h2 className="text-muted-foreground px-1 text-[13px] font-medium">
          Privacy
        </h2>
        <div className="bg-secondary divide-border flex flex-col divide-y rounded-xl px-4">
          <ToggleOption
            label="Online status"
            description="Show when you are online to other users"
            enabled={preferences.showOnline}
            busy={busy}
            onChange={(value) => handlePreferenceChange("showOnline", value)}
          />
          <ToggleOption
            label="Read receipts"
            description="Let others see when you have read their messages"
            enabled={preferences.readReceipts}
            busy={busy}
            onChange={(value) => handlePreferenceChange("readReceipts", value)}
          />
          <ToggleOption
            label="Typing indicators"
            description="Show when you are typing a message"
            enabled={preferences.typingIndicators}
            busy={busy}
            onChange={(value) =>
              handlePreferenceChange("typingIndicators", value)
            }
          />
          <ToggleOption
            label="Profile visibility"
            description="Allow anyone with your email to find you"
            enabled={preferences.profileVisible}
            busy={busy}
            onChange={(value) =>
              handlePreferenceChange("profileVisible", value)
            }
          />
          <ToggleOption
            label="Phone number visibility"
            description="Show your phone number to contacts"
            enabled={preferences.phoneVisible}
            busy={busy}
            onChange={(value) => handlePreferenceChange("phoneVisible", value)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-muted-foreground px-1 text-[13px] font-medium">
          Alerts
        </h2>
        <div className="bg-secondary divide-border flex flex-col divide-y rounded-xl px-4">
          <ToggleOption
            label="Push notifications"
            description={pushDescription}
            enabled={pushEnabled}
            disabled={!supported || pushBlocked}
            busy={pushLoading || busy}
            onChange={handlePushChange}
          />
        </div>
      </section>
    </div>
  );
}
