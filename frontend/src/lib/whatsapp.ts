export const INSTAGRAM_URL =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
  "https://www.instagram.com/p/DgbYJkkAmDw/";

export const INSTAGRAM_HANDLE = "@nextoraparfums";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Builds a WhatsApp concierge link.
 * When NEXT_PUBLIC_WHATSAPP_NUMBER is configured in .env.local, opens a direct chat
 * with Nextora Parfums; otherwise opens WhatsApp with the pre-filled inquiry text
 * so no unverified phone number is hardcoded.
 */
export function buildWhatsAppUrl(message: string): string {
  const configuredNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /\D/g,
    ""
  );
  const encoded = encodeURIComponent(message);
  if (configuredNumber) {
    return `https://wa.me/${configuredNumber}?text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?text=${encoded}`;
}

