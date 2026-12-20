import { SettingsPage } from "@/components/settings-page";
import { EditProfileForm } from "./_components/edit-profile-form";

export default function EditProfilePage() {
  return (
    <SettingsPage
      title="Edit profile"
      description="Update the name and photo people see when they chat with you."
    >
      <EditProfileForm />
    </SettingsPage>
  );
}
