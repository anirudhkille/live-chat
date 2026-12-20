import { SettingsPage } from "@/components/settings-page";
import { AppearanceForm } from "./_components/appearance-form";

export default function AppearancePage() {
  return (
    <SettingsPage
      title="Appearance"
      description="Choose a theme and customize your chat wallpaper."
    >
      <AppearanceForm />
    </SettingsPage>
  );
}
