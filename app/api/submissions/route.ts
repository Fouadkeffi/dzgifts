import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeAlgerianPhone } from "@/lib/phone";
import { countSubmissions, createOrFindSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ phone: z.string().min(1).max(32) });

/**
 * Handles a plain HTML form post: the phone form targets this route, so a tap
 * that lands before the page hydrates still creates the submission and moves
 * on instead of submitting a GET to /phone and losing the number.
 */
async function submitForm(request: Request) {
  let phone = "";
  try {
    const form = await request.formData();
    const value = form.get("phone");
    if (typeof value === "string") phone = value;
  } catch {
    phone = "";
  }

  if (!phone.trim()) return redirectTo("/phone?error=empty");

  const normalized = normalizeAlgerianPhone(phone);
  if (!normalized.ok) return redirectTo("/phone?error=format");

  try {
    const submission = await createOrFindSubmission(normalized.e164);
    return redirectTo(`/processing?id=${submission.id}`);
  } catch (error) {
    console.error("submission_create_failed", error);
    return redirectTo("/phone?error=server");
  }
}

function redirectTo(location: string) {
  return new NextResponse(null, { status: 303, headers: { Location: location } });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    return submitForm(request);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 422 });
  }

  const normalized = normalizeAlgerianPhone(parsed.data.phone);
  if (!normalized.ok) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 422 });
  }

  try {
    const submission = await createOrFindSubmission(normalized.e164);
    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    console.error("submission_create_failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const total = await countSubmissions();
    return NextResponse.json({ total });
  } catch (error) {
    console.error("submission_count_failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
