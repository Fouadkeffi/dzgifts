import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, Camera, ExternalLink, Gift, Info, Megaphone } from "lucide-react";
import {
  CAMPAIGN,
  OPERATORS,
  PROMO_IMAGE,
  PROMO_IMAGE_HEIGHT,
  PROMO_IMAGE_WIDTH,
} from "@/lib/campaign";
import { AD_PLACEMENTS } from "@/lib/advertising";
import { formatCampaignEnd, getCampaignTerms, hasOfficialTerms } from "@/lib/terms";
import { OperatorLogo } from "./brand-mark";

export function Hero() {
  return (
    <section className="hero">
      <div className="shell hero__grid">
        <div className="hero__copy">
          <span className="eyebrow">
            {CAMPAIGN.eyebrow} · 24 عاماً من الاتصال
          </span>
          <h1 className="hero__title">
            الذكرى الرابعة والعشرون لتأسيس <em>اتصالات الجزائر</em>
          </h1>
          <p className="hero__lead">{CAMPAIGN.subtitle}</p>

          <div className="offer" aria-label={`العرض: ${CAMPAIGN.offer}`}>
            <span className="offer__value ltr-num">60</span>
            <span className="offer__unit">جيجابايت</span>
            <span className="offer__free">مجاناً</span>
          </div>

          <p className="hero__note">{CAMPAIGN.supporting}</p>

          <div className="hero__actions">
            <Link href="/phone" className="btn btn--primary btn--lg">
              {CAMPAIGN.cta}
              <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            <a href="#steps" className="btn btn--ghost">
              كيف تستفيد من الهدية
            </a>
          </div>
        </div>

        <div className="poster-wrap">
          <span className="poster__badge" aria-hidden="true">
            <strong className="ltr-num">24</strong>
            <span>سنة</span>
          </span>
          <figure className="poster" style={{ margin: 0 }}>
            <Image
              src={PROMO_IMAGE}
              alt="الصورة الرسمية لحملة الذكرى الرابعة والعشرين لتأسيس اتصالات الجزائر: شعار اتصالات الجزائر، والرقم 24، وهدية 60 جيجابايت مجاناً، وهاتف يدعم 5G"
              width={PROMO_IMAGE_WIDTH}
              height={PROMO_IMAGE_HEIGHT}
              priority
              sizes="(min-width: 980px) 560px, 92vw"
            />
            <span className="poster__sheen" aria-hidden="true" />
          </figure>
          <p className="poster__caption">
            <Camera size={14} aria-hidden="true" />
            الصورة الرسمية لحملة الذكرى الرابعة والعشرين
          </p>
        </div>
      </div>
    </section>
  );
}

export function StatBand() {
  const stats = [
    { value: "24", suffix: "عاماً", label: "من الاتصال وخدمة المشتركين" },
    { value: "3", suffix: "متعاملين", label: "معنيون بالعرض في الجزائر" },
    { value: "60", suffix: "جيجابايت", label: "هدية لمشتركي الهاتف النقال" },
  ];
  return (
    <section className="stat-band" aria-label="أرقام الحملة">
      <div className="shell stat-band__grid">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <span className="stat__value ltr-num">
              {stat.value} <em>{stat.suffix}</em>
            </span>
            <span className="stat__label">{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function OperatorsSection() {
  return (
    <section className="section" id="operators" aria-labelledby="operators-title">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">شركاء الشبكة</span>
          <h2 className="section-title" id="operators-title">
            {CAMPAIGN.operatorTitle}
          </h2>
          <p className="section-lead">{CAMPAIGN.operatorIntro}</p>
        </div>

        <div className="operators__grid">
          {OPERATORS.map((operator, index) => (
            <article
              className="operator"
              key={operator.id}
              style={{ "--op-color": operator.color } as React.CSSProperties}
            >
              <span className="operator__index">0{index + 1}</span>
              <OperatorLogo name={operator.id} />
              <h3 className="operator__name">{operator.ar}</h3>
              <span className="operator__latin">{operator.fr}</span>
              <p className="operator__note">
                <span className="operator__dot" aria-hidden="true" />
                {operator.note}
              </p>
            </article>
          ))}
        </div>

        <p className="section-footnote">{CAMPAIGN.notices.logos}</p>
      </div>
    </section>
  );
}

export function StepsSection() {
  const steps = [
    {
      title: "أدخل رقم هاتفك",
      text: "أدخل رقمك بالصيغة الجزائرية الصحيحة للبدء في المشاركة.",
      icon: <Camera size={16} aria-hidden="true" />,
    },
    {
      title: "انتظر معالجة الطلب",
      text: "تُعرض لك رسالة الانتظار ثم نتيجة هذه المرحلة.",
      icon: <Award size={16} aria-hidden="true" />,
    },
    {
      title: "شارك العرض",
      text: "شارك الرابط عبر واتساب أو ماسنجر وتابع تقدم مشاركتك.",
      icon: <Gift size={16} aria-hidden="true" />,
    },
  ];

  return (
    <section className="section" id="steps" aria-labelledby="steps-title">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">خطوات المشاركة</span>
          <h2 className="section-title" id="steps-title">
            ثلاث خطوات للاستفادة من الهدية
          </h2>
          <p className="section-lead">{CAMPAIGN.description}</p>
        </div>

        <ol className="steps" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map((step, index) => (
            <li className="step" key={step.title}>
              <span className="step__num ltr-num" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.text}</p>
            </li>
          ))}
        </ol>

        <div style={{ marginTop: "1.75rem", display: "flex", gap: ".75rem", flexWrap: "wrap" }}>
          <Link href="/phone" className="btn btn--primary">
            ابدأ الآن
            <ArrowLeft size={17} aria-hidden="true" />
          </Link>
          <span className="link-inline" style={{ cursor: "default" }}>
            <ArrowRight size={15} aria-hidden="true" />
            تُعلن شروط الاستفادة الرسمية من طرف اتصالات الجزائر.
          </span>
        </div>
      </div>
    </section>
  );
}

const AD_ICONS = {
  award: Award,
  megaphone: Megaphone,
  gift: Gift,
} as const;

export function AdsSection() {
  if (AD_PLACEMENTS.length === 0) return null;

  return (
    <section className="section ads" id="ads" aria-labelledby="ads-title">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">شركاؤنا</span>
          <h2 className="section-title" id="ads-title">
            العروض الإعلانية
          </h2>
          <p className="section-lead">اكتشفوا العروض المقدمة من شركائنا الإعلانيين.</p>
        </div>

        <div className="ads__grid">
          {AD_PLACEMENTS.map((ad, index) => {
            const Icon = AD_ICONS[ad.icon];
            return (
              <article className="ad-card" key={ad.id}>
                <div className="ad-card__top">
                  <span className="ad-card__icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="ad-card__label">الشريك 0{index + 1}</span>
                </div>
                <h3 className="ad-card__title">{ad.title}</h3>
                <p className="ad-card__text">{ad.description}</p>
                <div className="ad-card__action">
                  <a
                    className="btn btn--ghost"
                    href={ad.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-no-ad
                  >
                    <span>{ad.label}</span>
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TermsSection() {
  const terms = getCampaignTerms();
  const official = hasOfficialTerms(terms);

  return (
    <section className="section terms" id="terms" aria-labelledby="terms-title">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">شروط الاستفادة</span>
          <h2 className="section-title" id="terms-title">
            شروط الاستفادة وخطوات التفعيل
          </h2>
        </div>

        {official ? (
          <div className="terms__body">
            {terms.eligibility ? (
              <div className="terms__card">
                <h3 className="terms__card-title">من يستفيد من العرض</h3>
                <p className="terms__text">{terms.eligibility}</p>
              </div>
            ) : null}

            {terms.activationSteps.length > 0 ? (
              <div className="terms__card">
                <h3 className="terms__card-title">خطوات التفعيل</h3>
                <ol className="terms__steps">
                  {terms.activationSteps.map((step, index) => (
                    <li className="terms__step" key={step}>
                      <span className="step__num ltr-num" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            <div className="terms__meta">
              {terms.endsAt ? (
                <p className="terms__end">
                  ينتهي العرض في <strong className="ltr-num">{formatCampaignEnd(terms.endsAt)}</strong>
                </p>
              ) : null}
              {terms.officialSource ? (
                <a
                  className="link-inline"
                  href={terms.officialSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-no-ad
                >
                  الصفحة الرسمية للشروط
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="terms__pending">
            <Info size={18} aria-hidden="true" />
            <span>{CAMPAIGN.notices.conditions}</span>
          </p>
        )}
      </div>
    </section>
  );
}
