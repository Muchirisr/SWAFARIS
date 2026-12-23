// components/legal/LegalPage.tsx
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Footer } from "@/components/layout/Footer";
import { BackLink } from "@/components/legal/BackLink";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="wash min-h-screen min-h-[100dvh]">
      <Section>
        <Container maxWidth="max-w-2xl">
                    <BackLink />
          <h1 className="font-display text-4xl md:text-5xl font-semibold mt-8 mb-2">{title}</h1>
          <p className="text-sm text-neutral-500 mb-10">Last updated {updated}</p>
          <div className="space-y-4">{children}</div>
        </Container>
            </Section>
      <Footer />
    </main>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-2xl font-semibold text-gold pt-6">{children}</h2>;
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="text-neutral-300 leading-relaxed">{children}</p>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc pl-6 space-y-2 text-neutral-300 leading-relaxed">{children}</ul>;
}