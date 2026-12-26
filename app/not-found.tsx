// app/not-found.tsx
// Shown for any address that does not exist, and when a page calls notFound().
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export default function NotFound() {
  return (
    <main className="wash min-h-screen min-h-[100dvh] flex items-center">
      <Section className="w-full">
        <Container maxWidth="max-w-xl" className="text-center">
          <p className="text-gold uppercase tracking-[0.3em] text-xs mb-4">Not found</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-4">
            We could not find that page.
          </h1>
          <p className="text-neutral-400 mb-10 leading-relaxed">
            The link may be old or mistyped. Your safari is still waiting for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/begin" className="gold-btn rounded-full px-8 py-4 font-medium">
              Start your journey
            </Link>
            <Link href="/" className="text-gold underline underline-offset-4">
              Back to the home page
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
