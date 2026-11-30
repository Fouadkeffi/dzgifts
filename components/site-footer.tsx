import Link from "next/link";
import { siFacebook, siInstagram, siYoutube } from "simple-icons";
import { BrandMark } from "./brand-mark";

const SOCIALS = [
  { label: "فيسبوك", icon: siFacebook },
  { label: "إنستغرام", icon: siInstagram },
  { label: "يوتيوب", icon: siYoutube },
];

export function SiteFooter() {
  return (
    <footer className="site-footer" id="footer">
      <div className="shell">
        <div className="footer__grid">
          <div className="footer__brand">
            <span className="brand">
              <BrandMark />
              <span className="brand__text">
                <span className="brand__name">اتصالات الجزائر</span>
                <span className="brand__latin">ALGERIE TELECOM</span>
              </span>
            </span>
            <div className="footer__names">
              <strong>اتصالات الجزائر</strong>
              <span>ALGERIE TELECOM</span>
            </div>
            <p className="footer__text">
              موقع تعريفي بحملة الذكرى الرابعة والعشرين لتأسيس اتصالات الجزائر.
            </p>
          </div>

          <div>
            <p className="footer__col-title">أقسام الموقع</p>
            <nav className="footer__links" aria-label="أقسام الموقع">
              <Link href="/">الصفحة الرئيسية</Link>
              <Link href="/phone">اكتشف العرض</Link>
              <Link href="/#terms">شروط الاستفادة</Link>
              <Link href="/#operators">المتعاملون الثلاثة</Link>
            </nav>
          </div>

          <div>
            <p className="footer__col-title">قنوات اتصالات الجزائر</p>
            <div className="social-row">
              {SOCIALS.map((social) => (
                <span className="social" key={social.label} title={social.label} aria-label={social.label}>
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor">
                    <path d={social.icon.path} />
                  </svg>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 اتصالات الجزائر</span>
          <span>الذكرى الرابعة والعشرون</span>
        </div>
      </div>
    </footer>
  );
}
