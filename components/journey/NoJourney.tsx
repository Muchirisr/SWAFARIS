import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export function NoJourney() {
  return (
    <main className="wash min-h-screen min-h-[100dvh] flex items-center">
      <Section className="w-full">
        <Container maxWidth="max-w-xl" className="text-center">
          <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6">Your journey</p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-4">We can&rsquo;t find your journey here.</h1>
          <p className="text-neutral-400 mb-10">
            Your journey is only held while you move through the pages. If you refreshed or opened
            this page directly, please start again.
          </p>
          <Link href="/begin" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
            Start again
          </Link>
        </Container>
      </Section>
    </main>
  );
}