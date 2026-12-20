import { SettingsPage } from "@/components/settings-page";
import { SecuritySettings } from "@/features/e2e/components/security-settings";

export default function SecurityPage() {
  return (
    <SettingsPage
      title="Security & encryption"
      description="Review your encryption keys and recovery options."
    >
      <SecuritySettings />
    </SettingsPage>
  );
}
