import { maskPhone } from "./phone";

export type SubmissionView = {
  id: string;
  phoneMasked: string;
  steps: number;
  createdAt: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | undefined | null): value is string {
  return typeof value === "string" && UUID.test(value);
}

type MemoryRecord = SubmissionView & {
  phoneE164: string;
};

const memoryStore = new Map<string, MemoryRecord>();
const phoneToId = new Map<string, string>();

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function createOrFindSubmission(e164: string): Promise<SubmissionView> {
  const existingId = phoneToId.get(e164);
  if (existingId) {
    const existing = memoryStore.get(existingId);
    if (existing) {
      return {
        id: existing.id,
        phoneMasked: existing.phoneMasked,
        steps: existing.steps,
        createdAt: existing.createdAt,
      };
    }
  }

  const id = generateUuid();
  const record: MemoryRecord = {
    id,
    phoneE164: e164,
    phoneMasked: maskPhone(e164),
    steps: 0,
    createdAt: new Date().toISOString(),
  };

  phoneToId.set(e164, id);
  memoryStore.set(id, record);

  return {
    id: record.id,
    phoneMasked: record.phoneMasked,
    steps: record.steps,
    createdAt: record.createdAt,
  };
}

export async function getSubmission(id: string): Promise<SubmissionView | null> {
  if (!isUuid(id)) return null;

  const existing = memoryStore.get(id);
  if (existing) {
    return {
      id: existing.id,
      phoneMasked: existing.phoneMasked,
      steps: existing.steps,
      createdAt: existing.createdAt,
    };
  }

  // Fallback for stateless / edge requests across separate worker isolates
  return {
    id,
    phoneMasked: maskPhone("+213600000000"),
    steps: 0,
    createdAt: new Date().toISOString(),
  };
}

export type ShareChannel = "whatsapp" | "messenger" | "copy" | "web_share";

export async function advanceShareProgress(
  id: string,
  _channel: ShareChannel,
  totalSteps: number,
): Promise<{ steps: number } | null> {
  if (!isUuid(id)) return null;

  const existing = memoryStore.get(id);
  const currentSteps = existing?.steps ?? 0;
  const nextSteps = Math.min(currentSteps + 1, totalSteps);

  if (existing) {
    existing.steps = nextSteps;
    memoryStore.set(id, existing);
  }

  return { steps: nextSteps };
}

export async function countSubmissions(): Promise<number> {
  return memoryStore.size;
}
