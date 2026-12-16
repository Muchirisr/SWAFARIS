// components/layout/Footer.tsx
import Link from "next/link";
import { Container } from "@/components/layout/Container";

export function Footer() {
  return (
    <footer className="border-t border-neutral-800 bg-neutral-950">
      <Container className="py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-display text-xl tracking-[0.3em] text-gold pl-[0.3em]">SWAFARIS</p>
        <nav className="flex gap-6 text-sm text-neutral-400">
          <Link href="/privacy" className="hover:text-gold">Privacy</Link>
          <Link href="/terms" className="hover:text-gold">Terms</Link>
        </nav>
        <p className="text-sm text-neutral-500">&copy; 2026 Swafaris</p>
      </Container>
    </footer>
  );
}