import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ProcessingView } from "@/components/processing-view";
import { createOrFindSubmission, getSubmission, isUuid } from "@/lib/submissions";
import { normalizeAlgerianPhone } from "@/lib/phone";

export const metadata: Metadata = {
  title: "معالجة الطلب",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ProcessingPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; phone?: string }>;
}) {
  const { id, phone } = await searchParams;

  // No-JS fallback: the phone form is a GET so a tap before hydration still
  // registers the number (idempotent per number) and lands on this page.
  if (!isUuid(id) && phone) {
    const result = normalizeAlgerianPhone(phone);
    if (!result.ok) redirect(`/phone?error=${result.reason}`);
    const created = await createOrFindSubmission(result.e164);
    redirect(`/processing?id=${created.id}`);
  }

  if (!isUuid(id)) redirect("/phone");

  const submission = await getSubmission(id);
  if (!submission) redirect("/phone");

  return (
    <div className="shell screen">
      <div className="back-row">
        <nav className="crumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">معالجة الطلب</span>
        </nav>
        <span className="crumbs num">الخطوة 3 من 4</span>
      </div>

      <ProcessingView id={id} phoneMasked={submission.phoneMasked} />

      <div style={{ marginTop: "1.25rem" }}>
        <Link href="/" className="link-inline">
          <ArrowRight size={15} aria-hidden="true" />
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </div>
  );
}
