import { InfoPage } from "@/components/info-page";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <InfoPage title="Contact">
      <p>
        Questions, feedback or a problem with your account? Reach out to the
        maintainer through the contact details on the project repository.
      </p>
      <p>
        When reporting a bug, include the device or browser you used and what
        you were trying to do. Please do not send passwords or one-time codes.
      </p>
    </InfoPage>
  );
}
