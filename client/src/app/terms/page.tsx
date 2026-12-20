import { InfoPage } from "@/components/info-page";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Service">
      <p>
        Use Live Chat respectfully and only with people who want to hear from
        you. You are responsible for the messages you send and for keeping your
        account secure.
      </p>
      <p>
        The service is provided as is, without warranties of availability or
        fitness for a particular purpose. We may update or pause the service
        when needed to keep it safe and reliable.
      </p>
      <p>
        Do not use Live Chat to harass others, share illegal content, or attempt
        to disrupt the service.
      </p>
    </InfoPage>
  );
}
