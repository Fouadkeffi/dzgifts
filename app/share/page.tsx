import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ShareExperience } from "@/components/share-experience";
import { resolveCampaignShortUrl, resolveSiteUrl } from "@/lib/campaign";
import { campaignQrSvg } from "@/lib/qr";
import { getSubmission, isUuid } from "@/lib/submissions";

export const metadata: Metadata = {
  title: "مشاركة العرض",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SharePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!isUuid(id)) redirect("/phone");

  const submission = await getSubmission(id);
  if (!submission) redirect("/phone");

  const headerList = await headers();
  const shortUrl = resolveCampaignShortUrl(
    headerList.get("host"),
    headerList.get("x-forwarded-proto"),
  );
  const campaignUrl = `${resolveSiteUrl(
    headerList.get("host"),
    headerList.get("x-forwarded-proto"),
  )}/`;
  const qrSvg = await campaignQrSvg(shortUrl);

  return (
    <div className="shell screen">
      <div className="back-row">
        <nav className="crumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">مشاركة العرض</span>
        </nav>
      </div>

      <ShareExperience
        id={submission.id}
        initialSteps={submission.steps}
        campaignUrl={campaignUrl}
        shortUrl={shortUrl}
        qrSvg={qrSvg}
      />

      <div style={{ marginTop: "1.5rem" }}>
        <Link href="/" className="link-inline">
          <ArrowRight size={15} aria-hidden="true" />
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </div>
  );
}
