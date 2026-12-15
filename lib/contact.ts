// lib/contact.ts
// WhatsApp concierge link. The number comes from NEXT_PUBLIC_WHATSAPP_NUMBER (international format, digits only).
// If it is missing, no link is returned, so the site never shows a dead button.

export function whatsappUrl(message: string): string | null {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}