import { NextResponse, after } from "next/server";
import { prisma } from "@/lib/db/client";
import { leadRequestSchema } from "@/lib/validation/leadRequest";
import { sendLeadNotification } from "@/lib/notifications/sendLeadNotification";

// Bump this when the privacy policy changes in a way that needs fresh consent.
const CONSENT_VERSION = "2026-12-16";

export async function POST(request: Request) {
  // Guard 1: the body must be parseable JSON.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  // Guard 2: the JSON must match the lead request schema.
  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid lead submission.",
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const { name, email, phone, message, channel, shareSlug } = parsed.data;

  try {
    // Link the lead to the journey if the share slug matches one; an unknown slug is simply ignored.
    const blueprint = shareSlug
      ? await prisma.journeyBlueprint.findUnique({ where: { shareSlug }, select: { id: true } })
      : null;

    const lead = await prisma.lead.create({
      data: {
        name,
        email,
        phone: phone ?? null,
        message: message ?? null,
        channel,
        blueprintId: blueprint?.id ?? null,
        consentAt: new Date(),
        consentVersion: CONSENT_VERSION,
      },
    });

    // The lead is saved. The email goes out after the response, so the traveler is not kept waiting.
    // sendLeadNotification never throws (it catches internally).
    after(() => sendLeadNotification({ id: lead.id, name, email, phone, message, channel }));

    return NextResponse.json({ id: lead.id });
  } catch (err) {
    console.error("Failed to save lead:", err);
    return NextResponse.json({ error: "Could not save your request. Please try WhatsApp instead." }, { status: 500 });
  }
}