import { count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { shareEvents, shareProgress, submissions } from "@/db/schema";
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

export async function createOrFindSubmission(e164: string): Promise<SubmissionView> {
  const [row] = await db
    .insert(submissions)
    .values({ phoneE164: e164 })
    .onConflictDoUpdate({
      target: submissions.phoneE164,
      set: { updatedAt: new Date() },
    })
    .returning();

  await db
    .insert(shareProgress)
    .values({ submissionId: row.id, steps: 0 })
    .onConflictDoNothing();

  const [progress] = await db
    .select()
    .from(shareProgress)
    .where(eq(shareProgress.submissionId, row.id));

  return {
    id: row.id,
    phoneMasked: maskPhone(row.phoneE164),
    steps: progress?.steps ?? 0,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getSubmission(id: string): Promise<SubmissionView | null> {
  if (!isUuid(id)) return null;
  const [row] = await db
    .select({
      id: submissions.id,
      phoneE164: submissions.phoneE164,
      createdAt: submissions.createdAt,
      steps: shareProgress.steps,
    })
    .from(submissions)
    .leftJoin(shareProgress, eq(shareProgress.submissionId, submissions.id))
    .where(eq(submissions.id, id));

  if (!row) return null;
  return {
    id: row.id,
    phoneMasked: maskPhone(row.phoneE164),
    steps: row.steps ?? 0,
    createdAt: row.createdAt.toISOString(),
  };
}

export type ShareChannel = "whatsapp" | "messenger" | "copy" | "web_share";

export async function advanceShareProgress(
  id: string,
  channel: ShareChannel,
  totalSteps: number,
): Promise<{ steps: number } | null> {
  const existing = await getSubmission(id);
  if (!existing) return null;

  const [row] = await db
    .insert(shareProgress)
    .values({ submissionId: id, steps: 1, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: shareProgress.submissionId,
      set: {
        steps: sql`least(${shareProgress.steps} + 1, ${totalSteps})`,
        updatedAt: new Date(),
      },
    })
    .returning({ steps: shareProgress.steps });

  await db.insert(shareEvents).values({ submissionId: id, channel, step: row.steps });
  await db
    .update(submissions)
    .set({ updatedAt: new Date() })
    .where(eq(submissions.id, id));

  return { steps: row.steps };
}

export async function countSubmissions(): Promise<number> {
  const [row] = await db.select({ value: count() }).from(submissions);
  return Number(row?.value ?? 0);
}
