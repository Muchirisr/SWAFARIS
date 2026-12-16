import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export default function BeginPage() {
  return (
        <main className="theme-light wash min-h-screen min-h-[100dvh] flex items-center">
            <Section className="w-full">
        <Container maxWidth="max-w-xl" className="text-center">
          <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6">Karibu</p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-4">A few honest questions.</h1>
          <p className="text-neutral-300 mb-2">No right answers, only yours.</p>
          <p className="text-neutral-400 mb-10">About two minutes. What you share shapes everything that follows.</p>
          <Link href="/questions" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
            Start
          </Link>
        </Container>
      </Section>
    </main>
  );
}