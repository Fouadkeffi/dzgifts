import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PhoneForm, PhoneHead, type PhoneError } from "@/components/phone-form";

export const metadata: Metadata = {
  title: "رقم الهاتف",
  description: "أدخل رقم هاتفك بالصيغة الجزائرية الصحيحة للمشاركة في حملة الذكرى الرابعة والعشرين.",
  robots: { index: false, follow: false },
};

const ERRORS: PhoneError[] = ["empty", "format", "server"];

export default async function PhonePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError = ERRORS.find((value) => value === error) ?? null;

  return (
    <div className="shell screen">
      <div className="back-row">
        <nav className="crumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">رقم الهاتف</span>
        </nav>
        <span className="crumbs num">الخطوة 2 من 4</span>
      </div>

      <div className="panel">
        <PhoneHead />
        <PhoneForm initialError={initialError} />
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <Link href="/" className="link-inline">
          <ArrowRight size={15} aria-hidden="true" />
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </div>
  );
}
