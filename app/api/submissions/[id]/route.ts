import { NextResponse } from "next/server";
import { getSubmission } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const submission = await getSubmission(id);
    if (!submission) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(submission);
  } catch (error) {
    console.error("submission_read_failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
