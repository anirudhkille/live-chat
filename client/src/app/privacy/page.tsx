import { InfoPage } from "@/components/info-page";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy">
      <p>
        Live Chat stores the name, email address and profile photo you choose to
        provide so that you can sign in and talk to people. Sign-in uses a
        six-digit code sent to your email, and there is no password to store.
      </p>
      <p>
        Direct messages are encrypted on your device before they are sent. We
        cannot read them. Group chats and call logs are stored so the app can
        show your conversations and call history.
      </p>
      <p>
        Push notification tokens are stored only when you enable notifications
        and are removed when you log out. We do not sell personal information.
      </p>
    </InfoPage>
  );
}
