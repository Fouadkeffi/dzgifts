export const CAMPAIGN = {
  anniversary: 24,
  giftGb: 60,
  title: "الذكرى الرابعة والعشرون لتأسيس اتصالات الجزائر",
  eyebrow: "الذكرى الرابعة والعشرون",
  subtitle:
    "احتفالاً بهذه المناسبة، ندعوكم لاكتشاف العرض الترويجي المخصص لمشتركي شبكات الهاتف النقال الثلاثة في الجزائر.",
  offer: "60 جيجابايت مجاناً",
  supporting: "هدية مميزة لمشتركي المتعاملين الثلاثة في الجزائر.",
  description:
    "اكتشفوا تفاصيل العرض وأكملوا الخطوات المطلوبة للتعرف على كيفية الاستفادة من الهدية.",
  cta: "اكتشف العرض",
  operatorTitle: "المتعاملون الثلاثة للهاتف النقال في الجزائر",
  operatorIntro: "العرض يشمل متعاملي الهاتف النقال الثلاثة",
  notices: {
    conditions:
      "تُعلن شروط الاستفادة الرسمية ومدّة الحملة من طرف اتصالات الجزائر، وتُضاف إلى هذه الصفحة فور اعتمادها.",
    logos: "تُعرض الشعارات الرسمية للمتعاملين الثلاثة.",
  },
} as const;

const deployedHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ??
  process.env.VERCEL_URL ??
  process.env.URL ??
  process.env.DEPLOY_PRIME_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (deployedHost ? `https://${deployedHost}` : "http://localhost:3000")
).replace(/\/$/, "");

const LOOPBACK = /^https?:\/\/(localhost|127\.|0\.0\.0\.0)/;

/**
 * Public site origin for the current request. A configured URL wins, except
 * when it is a loopback address while the request arrived on a real host —
 * that combination is local development, and the visitor's own host is right.
 */
export function resolveSiteUrl(
  host?: string | null,
  forwardedProto?: string | null,
): string {
  const requestIsLocal =
    !host || host.startsWith("localhost") || host.startsWith("127.") || host.startsWith("0.0.0.0");
  const configured = process.env.NEXT_PUBLIC_SITE_URL || (deployedHost ? SITE_URL : null);
  const useConfigured = configured && !(LOOPBACK.test(configured) && !requestIsLocal);
  if (useConfigured) return SITE_URL;
  if (host) {
    const proto = forwardedProto ?? (requestIsLocal ? "http" : "https");
    return `${proto}://${host}`;
  }
  return SITE_URL;
}

export function resolveCampaignShortUrl(
  host?: string | null,
  forwardedProto?: string | null,
): string {
  return (
    process.env.NEXT_PUBLIC_CAMPAIGN_SHORT_URL?.trim() ||
    `${resolveSiteUrl(host, forwardedProto)}${SHORT_LINK_PATH}`
  ).replace(/\/$/, "");
}

export const PROMO_IMAGE = "/campaign/anniversary-24.png";
export const PROMO_IMAGE_WIDTH = 1672;
export const PROMO_IMAGE_HEIGHT = 941;

/** Social preview: the same artwork resized to 1200×675 and saved as a
 *  progressive JPEG (~180 KB) so Facebook, WhatsApp and X render it quickly. */
export const PROMO_OG_IMAGE = "/campaign/anniversary-24-og.jpg";
export const PROMO_OG_IMAGE_WIDTH = 1200;
export const PROMO_OG_IMAGE_HEIGHT = 675;

export const SHARE_MESSAGE = `🎉 بمناسبة الذكرى الرابعة والعشرين لتأسيس اتصالات الجزائر!

اكتشفوا العرض الترويجي المميز:

🎁 60 جيجابايت مجاناً

للتعرف على تفاصيل العرض وشروط الاستفادة، زوروا الرابط التالي:`;

/** Preview title used by social platforms and by the share sheet. */
export const SHARE_TITLE =
  "60 جيجابايت مجانا بمناسبة الذكرى الرابعة والعشرين لاتصالات الجزائر";

/**
 * The share text never contains the URL. Callers append it exactly once, and
 * the Web Share API adds it a second time through its own `url` field, which
 * is why Messenger used to show the link twice or three times. `shareText` is
 * the only place that joins message and link, and it strips any copy of the
 * same URL out of the body first.
 */
export function shareText(url: string) {
  const link = url.trim();
  if (!link) return SHARE_MESSAGE;
  const body = SHARE_MESSAGE.split(link)
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
  return `${body}\n${link}`;
}

export const PUBLIC_SHARE_PAGE = "/share";

/** Local short path that redirects to the campaign landing page. */
export const SHORT_LINK_PATH = "/24";

/**
 * Campaign short link printed on the share page and encoded in the QR code.
 * Set NEXT_PUBLIC_CAMPAIGN_SHORT_URL when the owner's own short domain
 * (for example at.dz/24) is available; otherwise the site's own /24 is used.
 */
export const CAMPAIGN_SHORT_URL = (
  process.env.NEXT_PUBLIC_CAMPAIGN_SHORT_URL?.trim() || `${SITE_URL}${SHORT_LINK_PATH}`
).replace(/\/$/, "");


export const OPERATORS = [
  {
    id: "mobilis",
    ar: "موبيليس",
    fr: "MOBILIS",
    color: "#009640",
    note: "متعامل الهاتف النقال في الجزائر",
  },
  {
    id: "djezzy",
    ar: "جازي",
    fr: "DJEZZY",
    color: "#E4002B",
    note: "متعامل الهاتف النقال في الجزائر",
  },
  {
    id: "ooredoo",
    ar: "أوريدو",
    fr: "OOREDOO",
    color: "#EE1C25",
    note: "متعامل الهاتف النقال في الجزائر",
  },
] as const;

export const TOTAL_STEPS = 10;
