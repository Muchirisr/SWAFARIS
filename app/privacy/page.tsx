// app/privacy/page.tsx
import type { Metadata } from "next";
import { LegalPage, H2, P, UL } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy notice — Swafaris",
  description: "How Swafaris collects, uses and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy notice" updated="16 December 2026">
      <P>
        This notice explains what personal data Swafaris collects, why, who handles it and what
        choices you have. We aim to keep it plain and short.
      </P>

      <H2>Who we are</H2>
      <P>
        Swafaris is operated by [REQUIRES_VERIFICATION: legal name or trading name of the data
        controller], [REQUIRES_VERIFICATION: postal address, Kenya]. You can reach us at
        [REQUIRES_VERIFICATION: contact email] or on WhatsApp.
      </P>

      <H2>What we collect</H2>
      <UL>
        <li>Your answers to our questions about how you like to travel.</li>
        <li>The journey we shape from those answers, and the private link to it.</li>
        <li>
          If you send us an enquiry: your name and contact details, your message, the contact
          method you chose, and a record of when you agreed to this notice.
        </li>
        <li>
          Basic technical records that our hosting provider may keep, such as your IP address and
          the time of your visit. [REQUIRES_VERIFICATION: confirm what Vercel logs]
        </li>
      </UL>
      <P>
        Swafaris does not currently use cookies, analytics or advertising trackers. If that
        changes, we will update this notice first.
      </P>

      <H2>Why we use it</H2>
      <UL>
        <li>To build the journey you asked for.</li>
        <li>To reply to your enquiry and help plan your trip, based on your consent.</li>
        <li>To keep the service secure and working.</li>
      </UL>

      <H2>Who handles your data</H2>
      <P>
        We use service providers to run Swafaris: a database host (Supabase), a web host (Vercel)
        and an email service (Resend). They handle data only to provide those services to us. We
        do not sell your personal data. [REQUIRES_VERIFICATION: founder to confirm the next
        sentence] We will not pass your enquiry to a lodge or operator unless you ask us to.
      </P>

      <H2>Data stored outside Kenya</H2>
      <P>
        Our database is hosted in Europe (Sweden), and our other providers may process data in
        other countries. [REQUIRES_VERIFICATION: lawyer to confirm the safeguards and lawful basis
        for these transfers under the Data Protection Act, 2019]
      </P>

      <H2>How long we keep it</H2>
      <P>
        [REQUIRES_VERIFICATION: retention period for journeys, answers and enquiries]. When we no
        longer need your data, we delete it or remove anything that identifies you.
      </P>

      <H2>Your rights</H2>
      <P>
        Under the Data Protection Act, 2019, you can ask to see your data, correct it, delete it,
        or object to how we use it. You can withdraw your consent at any time. Withdrawing does not
        affect what we did before. To use any of these rights, contact us using the details above.
      </P>
      <P>
        If you are unhappy with how we handle your data, you can complain to the Office of the
        Data Protection Commissioner of Kenya (odpc.go.ke).
      </P>

      <H2>Security</H2>
      <P>
        We take reasonable steps to protect your data, including encrypted connections and
        restricted access. No online service can promise perfect security.
      </P>

      <H2>Children</H2>
      <P>Swafaris is for adults. Please do not use it if you are under 18.</P>

      <H2>Changes</H2>
      <P>
        If we change this notice in a way that matters, we will update the date above and, where
        the law requires, ask for your consent again.
      </P>
    </LegalPage>
  );
}