import QRCode from "qrcode";

const cache = new Map<string, string>();

/**
 * QR code for the campaign short link, rendered once on the server so the
 * share page ships no QR library to the browser.
 */
export async function campaignQrSvg(value: string): Promise<string> {
  const cached = cache.get(value);
  if (cached) return cached;

  const svg = await QRCode.toString(value, {
    type: "svg",
    margin: 1,
    width: 240,
    errorCorrectionLevel: "M",
    color: { dark: "#0a1524", light: "#ffffff" },
  });

  cache.set(value, svg);
  return svg;
}
