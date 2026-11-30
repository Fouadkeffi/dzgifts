import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "./brand-mark";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link href="/" className="brand" aria-label="اتصالات الجزائر — الصفحة الرئيسية">
          <BrandMark />
          <span className="brand__text">
            <span className="brand__name">اتصالات الجزائر</span>
            <span className="brand__latin">ALGERIE TELECOM</span>
          </span>
        </Link>
        <div className="header-actions">
          <Link href="/phone" className="btn btn--primary btn--sm">
            اكتشف العرض
            <ArrowLeft size={16} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
