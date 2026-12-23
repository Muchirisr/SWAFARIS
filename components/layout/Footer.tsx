// components/layout/Footer.tsx
import Link from "next/link";
import { Container } from "@/components/layout/Container";

const EMAIL = "swafaris.journeys@gmail.com";
const linkClass = "text-sm text-neutral-400 hover:text-gold transition-colors";
const headingClass = "text-xs uppercase tracking-[0.2em] text-neutral-500 mb-4";

export function Footer() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950">
      <Container maxWidth="max-w-5xl" className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <p className="font-display text-2xl tracking-[0.3em] text-gold">SWAFARIS</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
              A Kenya safari planning site that starts with you. Tell us how you like to travel
              and we shape a personal journey across the country&rsquo;s lodges.
            </p>
          </div>

          <nav aria-label="Explore">
            <h3 className={headingClass}>Explore</h3>
            <ul className="space-y-3">
              <li><Link href="/#how-it-works" className={linkClass}>How it works</Link></li>
              <li><Link href="/begin" className={linkClass}>Begin your journey</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h3 className={headingClass}>Legal</h3>
            <ul className="space-y-3">
              <li><Link href="/privacy" className={linkClass}>Privacy policy</Link></li>
              <li><Link href="/terms" className={linkClass}>Terms of use</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className={headingClass}>Connect</h3>
            <ul className="space-y-3">
              <li><a href={`mailto:${EMAIL}`} className={linkClass}>{EMAIL}</a></li>
              {whatsapp && (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    WhatsApp
                  </a>
                </li>
              )}
              <li className="text-sm text-neutral-500">Kenya</li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-neutral-800 pt-6 text-sm text-neutral-500">
          &copy; 2026 Swafaris. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}