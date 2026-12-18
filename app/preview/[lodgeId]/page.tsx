// app/preview/[lodgeId]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { getLodgeImagePath } from "@/lib/utils/images";
import { IMAGE_CREDITS } from "@/data/imageCredits";
import { LodgePreviewCard } from "@/components/preview/LodgePreviewCard";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export const metadata: Metadata = {
  title: "Lodge preview — Swafaris",
  robots: { index: false, follow: false },
};

export default async function LodgePreviewPage({
  params,
}: {
  params: Promise<{ lodgeId: string }>;
}) {
  const { lodgeId } = await params;
  const lodge = await prisma.lodge.findUnique({
    where: { id: lodgeId },
    select: { id: true, name: true, region: true },
  });
  if (!lodge) notFound();

  return (
    <main className="wash min-h-screen min-h-[100dvh]">
      <Section>
        <Container maxWidth="max-w-3xl">
          <p className="text-gold uppercase tracking-[0.3em] text-xs mb-4">Private preview</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-4">
            How {lodge.name} appears on Swafaris
          </h1>
          <p className="text-neutral-400 mb-10 leading-relaxed">
            Swafaris is a Kenya safari planning site in private beta. This is how your photo
            appears to travellers on your lodge card. This page is not listed publicly. Please
            reply to our email to confirm permission and how you would like to be credited. If
            you would rather we did not use the photo, tell us and we will remove it promptly.
          </p>
          <LodgePreviewCard
            name={lodge.name}
            region={lodge.region}
            imageSrc={getLodgeImagePath(lodge.id)}
            credit={IMAGE_CREDITS[lodge.id]}
          />
        </Container>
      </Section>
    </main>
  );
}