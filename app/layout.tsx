import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "@fontsource-variable/cairo";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";
import { FirstInteractionAd } from "@/components/ad-gate";
import { NetworkVerification } from "@/components/network-verification";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CAMPAIGN,
  PROMO_OG_IMAGE,
  PROMO_OG_IMAGE_HEIGHT,
  PROMO_OG_IMAGE_WIDTH,
  resolveSiteUrl,
} from "@/lib/campaign";

const title = CAMPAIGN.title;
const description = `${CAMPAIGN.subtitle} ${CAMPAIGN.offer}.`;
const ogTitle =
  "60 جيجابايت مجانا بمناسبة الذكرى الرابعة والعشرين لاتصالات الجزائر";
const ogDescription = "تعرف على تفاصيل الحملة والعرض وشروط الاستفادة.";
const ogImageAlt =
  "الصورة الرسمية لحملة الذكرى الرابعة والعشرين لتأسيس اتصالات الجزائر مع هدية 60 جيجابايت";

/**
 * Metadata is generated per request so `og:url` and `og:image` are absolute on
 * whatever host actually serves the page. A relative image or one built from a
 * localhost env value is unreachable for Facebook, WhatsApp and Messenger, and
 * the preview then falls back to a bare link.
 */
export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const siteUrl = resolveSiteUrl(
    requestHeaders.get("host"),
    requestHeaders.get("x-forwarded-proto"),
  );
  const imageUrl = `${siteUrl}${PROMO_OG_IMAGE}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${title} | اتصالات الجزائر`,
      template: "%s | اتصالات الجزائر",
    },
    description,
    applicationName: "اتصالات الجزائر — الذكرى الرابعة والعشرون",
    alternates: { canonical: `${siteUrl}/` },
    openGraph: {
      type: "website",
      locale: "ar_DZ",
      url: `${siteUrl}/`,
      siteName: "اتصالات الجزائر",
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          type: "image/jpeg",
          width: PROMO_OG_IMAGE_WIDTH,
          height: PROMO_OG_IMAGE_HEIGHT,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: imageUrl,
          width: PROMO_OG_IMAGE_WIDTH,
          height: PROMO_OG_IMAGE_HEIGHT,
          alt: ogImageAlt,
        },
      ],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          تخطّي إلى المحتوى
        </a>
        <SiteHeader />
        <FirstInteractionAd />
        <main id="main">{children}</main>
        <SiteFooter />
        <NetworkVerification />
      </body>
    </html>
  );
}
