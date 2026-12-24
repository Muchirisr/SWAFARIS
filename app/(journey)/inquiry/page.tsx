"use client";

import { useState } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { useJourney } from "@/components/providers/JourneyProvider";
import { whatsappUrl } from "@/lib/contact";

type SubmitState = "idle" | "submitting" | "success" | "error";

export default function InquiryPage() {
  const { blueprint, saved } = useJourney();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<SubmitState>("idle");

  const identity = blueprint?.identityTitle;
  const whatsapp = whatsappUrl(
    identity
      ? `Hi Swafaris, I just got "${identity}" and would like help planning my safari.`
      : "Hi Swafaris, I would like help planning my Kenya safari."
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message, channel: "form", consent, shareSlug: saved?.shareSlug }),
      });

      if (!response.ok) throw new Error("Request failed");
      setStatus("success");
    } catch (err) {
      console.error("Lead submission failed:", err);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <main className="wash min-h-screen min-h-[100dvh] flex items-center">
        <Section>
          <Container maxWidth="max-w-xl" className="text-center">
            <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6">Request Received</p>
            <h1 className="text-3xl md:text-4xl font-semibold mb-4">We&rsquo;ll be in touch shortly.</h1>
            <p className="text-neutral-400">
              A member of the Swafaris team will reach out to {email} to finalize your itinerary.
            </p>
          </Container>
        </Section>
      </main>
    );
  }

  return (
    <main className="wash min-h-screen min-h-[100dvh] flex items-center">
      <Section>
        <Container maxWidth="max-w-xl">
          <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6 text-center">Begin Planning</p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-10 text-center">
            Your journey is ready. Let&apos;s make it real.
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-5 py-3 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-gold"
            />
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-5 py-3 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-gold"
            />
            <input
              type="tel"
              placeholder="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-5 py-3 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-gold"
            />
            <textarea
              placeholder="Anything you'd like us to know? (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="px-5 py-3 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-gold resize-none"
            />

            <label className="flex items-start gap-3 text-sm text-neutral-400">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#efbf04]"
              />
              <span>
                I agree that Swafaris may contact me about my journey and store my details for that purpose, as described in the{" "}
                                <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-2">privacy policy</Link>.
              </span>
            </label>

            <button
              type="submit"
              disabled={status === "submitting" || !consent}
              className="gold-btn rounded-full px-8 py-4 font-medium disabled:opacity-50"
            >
              {status === "submitting" ? "Sending..." : "Request Full Itinerary"}
            </button>

            {status === "error" && (
              <p className="text-sm text-red-400 text-center">
                Something went wrong. Please try WhatsApp below instead.
              </p>
            )}
          </form>

          {whatsapp && (
            <div className="flex flex-col gap-4 mt-6">
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 rounded-full border border-neutral-700 text-neutral-200 font-medium hover:border-neutral-500 transition-colors text-center"
              >
                WhatsApp Concierge
              </a>
            </div>
          )}
        </Container>
      </Section>
    </main>
  );
}