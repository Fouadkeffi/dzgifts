import advertising from "@/content/advertising.json";

/**
 * Central advertising configuration. `placements` drives the sponsor cards and
 * the first-click opportunity and stays empty while the owner runs no network
 * ads; `finalCta` is the single sponsor destination behind the final button.
 */
export type AdPlacement = {
  id: string;
  label: string;
  title: string;
  description: string;
  url: string;
  icon: "award" | "megaphone" | "gift";
};

export const AD_PLACEMENTS = advertising.placements as AdPlacement[];

export const ADS_ENABLED = AD_PLACEMENTS.length > 0;

/** Destination opened on the visitor's first intentional click. */
export const FIRST_INTERACTION_AD: AdPlacement | null = AD_PLACEMENTS[0] ?? null;

/** Second, separate destination opened by the final call-to-action button. */
export type FinalAd = {
  label: string;
  disclosure: string;
  url: string;
};

/**
 * The sponsor link behind the final button only. It is configured separately
 * from `placements` so no other button, page or automatic trigger can ever
 * receive it: the owner allows exactly one advertising destination.
 */
export const FINAL_AD: FinalAd | null = advertising.finalCta ?? null;

/**
 * Advertising-network verification. It loads no placement and opens no
 * window: it only registers the provider's service worker once per page load.
 */
export const AD_NETWORK = advertising.verification;
