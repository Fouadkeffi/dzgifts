export type PhoneResult = { ok: true; e164: string } | { ok: false; reason: "empty" | "format" };

const DIGITS = /^[0-9]+$/;

/**
 * Algerian mobile numbers: 05x / 06x / 07x followed by 8 digits.
 * Accepts local (0XXXXXXXXX), international (+213XXXXXXXXX, 00213..., 213...)
 * and common separators, returning the E.164 form.
 */
export function normalizeAlgerianPhone(raw: string): PhoneResult {
  const cleaned = raw
    .replace(/[\s\-().\u00a0\u200f\u200e]/g, "")
    .replace(/^\+/, "");
  if (!cleaned) return { ok: false, reason: "empty" };
  if (!DIGITS.test(cleaned)) return { ok: false, reason: "format" };

  let national: string;
  if (cleaned.startsWith("00213")) national = cleaned.slice(5);
  else if (cleaned.startsWith("213")) national = cleaned.slice(3);
  else if (cleaned.startsWith("0")) national = cleaned.slice(1);
  else national = cleaned;

  if (!/^[567][0-9]{8}$/.test(national)) return { ok: false, reason: "format" };
  return { ok: true, e164: `+213${national}` };
}

export function maskPhone(e164: string): string {
  const digits = e164.replace(/\D/g, "").replace(/^213/, "");
  if (digits.length !== 9) return e164;
  return `0${digits.slice(0, 2)} •• •• ${digits.slice(-2)}`;
}
