import Link from "next/link";
import { Container } from "@/components/layout/Container";

export default function BeginPage() {
  return (
    <main className="min-h-screen min-h-[100dvh] flex items-center wash">
      <Container className="text-center">
        <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6">Before we begin</p>
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-semibold mb-6 leading-tight">
          A few honest questions.<br />No right answers — only yours.
        </h1>
        <p className="text-neutral-400 text-lg mb-10 max-w-xl mx-auto">
          It takes about three minutes. What you share shapes everything that follows.
        </p>
        <Link href="/questions" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
          Start
        </Link>
      </Container>
    </main>
  );
}