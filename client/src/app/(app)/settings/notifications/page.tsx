import { SettingsPage } from "@/components/settings-page";
import { NotificationPreferences } from "./_components/notification-preferences";

export default function NotificationsPage() {
  return (
    <SettingsPage
      title="Notifications"
      description="Choose what other people can see and how you get alerts."
    >
      <NotificationPreferences />

      <p className="text-muted-foreground text-center text-sm leading-6">
        Online status and read receipts are visible to people you chat with.
      </p>
    </SettingsPage>
  );
}
