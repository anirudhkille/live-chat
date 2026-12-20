import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="bg-background flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-accent text-primary flex h-20 w-20 items-center justify-center rounded-2xl">
        <Settings className="h-9 w-9" aria-hidden="true" />
      </div>
      <div className="flex max-w-md flex-col gap-2">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          Account settings
        </h2>
        <p className="text-muted-foreground text-base leading-7">
          Choose a setting from the menu to update your profile, notifications,
          security, or appearance.
        </p>
      </div>
    </div>
  );
}
