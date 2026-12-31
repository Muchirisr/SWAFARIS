import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { getLodgeTour } from "@/data/media";
import { lodgePhotoUrl } from "@/lib/media/photoUrl";
import { BackButton, PhotoTour, type TourPhoto } from "@/components/lodge/PhotoTour";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export default async function LodgePage({ params }: { params: Promise<{ lodgeId: string }> }) {
  const { lodgeId } = await params;
  const tour = getLodgeTour(lodgeId);
  if (!tour) notFound();

  const lodge = await prisma.lodge.findUnique({
    where: { id: lodgeId },
    select: { name: true, region: true },
  });
  if (!lodge) notFound();

  const photos: TourPhoto[] = tour.photos.flatMap((p) => {
    const src = lodgePhotoUrl(tour, p.file);
    return src ? [{ ...p, src }] : [];
  });

  return (
    <main className="wash min-h-[100dvh]">
      <Section>
        <Container>
          <BackButton />
          <h1 className="font-display text-3xl md:text-5xl font-semibold mb-2">{lodge.name}</h1>
          <p className="text-neutral-400 mb-8">{lodge.region}</p>
          {photos.length > 0 ? (
            <PhotoTour photos={photos} credit={tour.credit} />
          ) : (
            <p className="text-neutral-400">Photos cannot be shown right now. Please try again later.</p>
          )}
        </Container>
      </Section>
    </main>
  );
}
