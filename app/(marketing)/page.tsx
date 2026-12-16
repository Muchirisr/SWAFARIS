// app/(marketing)/page.tsx
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Hero } from "@/components/layout/Hero";
import { getIdentityImagePath } from "@/lib/utils/images";
import { Footer } from "@/components/layout/Footer";

const STEPS = [
  {
    title: "Tell us how you travel",
    copy: "Answer a few questions about what you want to feel, how you like to move and what comfort means to you.",
  },
  {
    title: "We shape your journey",
    copy: "We match you with lodges across Kenya and set them in an order that works, with the distance between regions taken into account.",
  },
  {
    title: "See your safari",
    copy: "You receive a personal journey to keep and share. When you are ready, you can send us an enquiry.",
  },
];

const YOU_GET = [
  "A travel portrait that describes how you like to explore",
  "A journey blueprint with the lodges chosen for you",
  "A timeline showing how your trip unfolds",
  "A private link you can share with the people travelling with you",
];

export default function LandingPage() {
  return (
    <main className="theme-light">
      <Hero />

      <Section id="how-it-works" className="bg-neutral-950">
        <Container>
          <h2 className="text-3xl md:text-4xl font-semibold text-center mb-4">
            Planning a safari, the other way round.
          </h2>
          <p className="text-neutral-400 text-center max-w-xl mx-auto mb-16 leading-relaxed">
            Most sites start with a destination or a price. Swafaris starts with you.
          </p>
          <div className="grid md:grid-cols-3 gap-10 text-center">
            {STEPS.map((step) => (
              <div key={step.title}>
                <h3 className="text-gold text-2xl font-medium mb-3">{step.title}</h3>
                <p className="text-neutral-400 leading-relaxed">{step.copy}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-neutral-900">
        <Container maxWidth="max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative aspect-[3/2] rounded-3xl overflow-hidden glow-gold">
              <Image
                src={getIdentityImagePath("deep-noticer")}
                alt="An example travel portrait from Swafaris"
                fill
                sizes="(min-width: 768px) 480px, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-semibold mb-6">What you get</h2>
              <ul className="space-y-4 text-neutral-300 leading-relaxed">
                {YOU_GET.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="text-gold mt-1">&#9670;</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="wash">
        <Container maxWidth="max-w-2xl" className="text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Ready to see your safari?
          </h2>
          <p className="text-neutral-400 mb-10">It takes about two minutes. Nothing is booked and nothing is charged.</p>
          <Link href="/begin" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
            Begin your journey
          </Link>
        </Container>
            </Section>
      <Footer />
    </main>
  );
}