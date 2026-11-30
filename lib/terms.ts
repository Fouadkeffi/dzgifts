import fs from "node:fs";
import path from "node:path";

export type CampaignTerms = {
  /** Official eligibility rule, word for word from the owner. */
  eligibility: string | null;
  /** Official activation steps, in the owner's order. */
  activationSteps: string[];
  /** ISO date (YYYY-MM-DD) on which the campaign ends, from the owner. */
  endsAt: string | null;
  /** Link to the owner's official page for these conditions. */
  officialSource: string | null;
};

const EMPTY: CampaignTerms = {
  eligibility: null,
  activationSteps: [],
  endsAt: null,
  officialSource: null,
};

const TERMS_FILE = path.join(process.cwd(), "content", "campaign-terms.json");

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Owner-supplied campaign rules. The site never writes its own eligibility
 * rules, activation steps or end date: until content/campaign-terms.json is
 * filled in, the page says the conditions are pending publication.
 */
export function getCampaignTerms(): CampaignTerms {
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(TERMS_FILE, "utf8"));
  } catch {
    return EMPTY;
  }
  if (typeof raw !== "object" || raw === null) return EMPTY;

  const record = raw as Record<string, unknown>;
  const steps = Array.isArray(record.activationSteps)
    ? record.activationSteps.map(clean).filter((step): step is string => step !== null)
    : [];

  const endsAt = clean(record.endsAt);
  const validEndsAt = endsAt && !Number.isNaN(Date.parse(endsAt)) ? endsAt : null;

  return {
    eligibility: clean(record.eligibility),
    activationSteps: steps,
    endsAt: validEndsAt,
    officialSource: clean(record.officialSource),
  };
}

export function hasOfficialTerms(terms: CampaignTerms): boolean {
  return Boolean(terms.eligibility || terms.activationSteps.length || terms.endsAt);
}

export function formatCampaignEnd(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-DZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
