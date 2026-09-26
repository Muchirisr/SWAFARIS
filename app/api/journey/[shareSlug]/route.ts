import { NextResponse } from "next/server";
import { getSharedJourney } from "@/lib/journey/getSharedJourney";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shareSlug: string }> }
) {
  const { shareSlug } = await params;
  const blueprint = await getSharedJourney(shareSlug);

  if (!blueprint) {
    return NextResponse.json({ error: "Journey not found." }, { status: 404 });
  }

  return NextResponse.json(blueprint);
}