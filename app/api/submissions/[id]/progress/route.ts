import { NextResponse } from "next/server";
import { z } from "zod";
import { TOTAL_STEPS } from "@/lib/campaign";
import { advanceShareProgress } from "@/lib/submissions";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  channel: z.enum(["whatsapp", "messenger", "copy", "web_share"]),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_channel" }, { status: 422 });
  }

  try {
    const result = await advanceShareProgress(id, parsed.data.channel, TOTAL_STEPS);
    if (!result) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({ steps: result.steps, total: TOTAL_STEPS });
  } catch (error) {
    console.error("progress_update_failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
