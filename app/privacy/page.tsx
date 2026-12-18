// app/privacy/page.tsx
import type { Metadata } from "next";
import { LegalPage, H2, P, UL } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy notice — Swafaris",
  description: "How Swafaris collects, uses and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy notice" updated="17 December 2026">
      <P>
        This notice explains what personal data Swafaris collects, why, who handles it and what
        choices you have. We aim to keep it plain and short.
      </P>

      <H2>Who we are</H2>
      <P>
        Swafaris is operated by Simon M Muchiri in Kenya. You can reach us at
        swafaris.journeys@gmail.com or on WhatsApp.
      </P>

      <H2>What we collect</H2>
      <UL>
        <li>Your answers to our questions about how you like to travel.</li>
        <li>The journey we shape from those answers, and the private link to it.</li>
        <li>
          If you send us an enquiry: your name, email address, phone number (if you give one),
          your message (if you write one), the contact method you chose, a link to the journey
          you were looking at, and a record of when you agreed to this notice.
        </li>
        <li>
                    Basic technical records that our hosting provider may keep, such as your IP address and
          the time of your visit. To limit misuse, we also keep a scrambled (hashed) form of your
          connection address for up to 24 hours.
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
        do not sell your personal data. We will not pass your enquiry to a lodge or operator
        unless you ask us to.
      </P>

      <H2>Data stored outside Kenya</H2>
      <P>
        Our database is hosted in Europe (Sweden), and our other service providers may process
        data in other countries. We share only what each provider needs to do its job.
      </P>

      <H2>How long we keep it</H2>
      <UL>
        <li>
          Enquiries: while we are in touch with you, and for 12 months after our last contact.
        </li>
        <li>Journeys and answers that never led to an enquiry: 12 months.</li>
      </UL>
      <P>
        After that we delete your personal data. If you ask us to delete it sooner, we will.
      </P>

      <H2>Improving Swafaris</H2>
      <P>
        We may keep combined, anonymised statistics, such as how many people choose each style of
        journey, to improve Swafaris. These cannot identify you. We do not use your enquiry
        details or your free-text note for this.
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