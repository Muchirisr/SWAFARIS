// app/terms/page.tsx
import type { Metadata } from "next";
import { LegalPage, H2, P, UL } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use — Swafaris",
  description: "The terms for using Swafaris.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="16 December 2026">
      <P>
        By using Swafaris you agree to these terms. If you do not agree, please do not use the
        service.
      </P>

      <H2>What Swafaris is</H2>
      <P>
        Swafaris helps you plan a safari in Kenya. We turn your answers into a suggested journey.
        It is a planning aid, not a booking. Using Swafaris does not reserve anything or create a
        contract for travel.
      </P>

      <H2>Beta</H2>
      <P>
        Swafaris is in an early beta. Features may change, and the service may be unavailable
        from time to time.
      </P>

      <H2>Your journey and enquiries</H2>
      <UL>
        <li>Suggestions are based on your answers and the information we hold. They are not guaranteed.</li>
        <li>
          Prices, availability and conditions can change and must be confirmed with us before you
          commit to anything.
        </li>
        <li>
          Sending an enquiry does not oblige you or us to go ahead. Any booking will have its own
          confirmed terms.
        </li>
        <li>
          We cannot promise any particular wildlife sighting, weather or road condition.
        </li>
      </UL>

      <H2>Lodges and other providers</H2>
      <P>
        Lodges, camps and operators are independent businesses. Their services are governed by
        their own terms. Photos and descriptions are for illustration and may not match your
        stay exactly.
      </P>

      <H2>Using the service fairly</H2>
      <P>
        Please give accurate information, do not misuse or disrupt the service, and do not copy
        or resell our content without our written permission. Swafaris, its name and its content
        belong to us or our licensors.
      </P>

      <H2>Our responsibility</H2>
      <P>
        We take care in building Swafaris, but we provide it as it is. [REQUIRES_VERIFICATION:
        lawyer to draft the limitation of liability under Kenyan law]. Nothing here limits
        rights you have under Kenyan consumer law.
      </P>

      <H2>Privacy</H2>
      <P>
        How we handle your personal data is explained in our privacy notice at /privacy.
      </P>

      <H2>Changes and governing law</H2>
      <P>
        We may update these terms and will change the date above when we do. These terms are
        governed by the laws of Kenya. [REQUIRES_VERIFICATION: lawyer to confirm jurisdiction
        and dispute-resolution wording]
      </P>

      <H2>Contact</H2>
      <P>[REQUIRES_VERIFICATION: contact email and address]</P>
    </LegalPage>
  );
}