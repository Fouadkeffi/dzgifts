"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  MessageCircle,
  QrCode,
  Sparkles,
  Trophy,
} from "lucide-react";
import { SHARE_MESSAGE, SHARE_TITLE, shareText, TOTAL_STEPS } from "@/lib/campaign";
import { FINAL_AD } from "@/lib/advertising";
import { openInNewTab } from "@/lib/open-tab";

type Channel = "whatsapp" | "messenger" | "copy" | "web_share";

/** Meta app id enables the official Messenger send dialog; without it the page
 *  falls back to the native share sheet and then to copying the message. */
const MESSENGER_APP_ID = process.env.NEXT_PUBLIC_MESSENGER_APP_ID?.trim() || "";

export function ShareExperience({
  id,
  initialSteps,
  campaignUrl,
  shortUrl,
  qrSvg,
}: {
  id: string;
  initialSteps: number;
  campaignUrl: string;
  shortUrl: string;
  qrSvg: string;
}) {
  const [steps, setSteps] = useState(Math.min(initialSteps, TOTAL_STEPS));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shortCopied, setShortCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const complete = steps >= TOTAL_STEPS;
  const percent = Math.round((steps / TOTAL_STEPS) * 100);

  async function record(channel: Channel) {
    if (steps >= TOTAL_STEPS) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/submissions/${id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
      if (!response.ok) throw new Error("progress_failed");
      const data = (await response.json()) as { steps: number };
      setSteps((current) => Math.max(current, Math.min(data.steps, TOTAL_STEPS)));
    } catch {
      setError("تعذّر حفظ تقدم المشاركة. تحققوا من الاتصال ثم أعيدوا المحاولة.");
    } finally {
      setSaving(false);
    }
  }

  async function writeClipboard(text: string): Promise<boolean> {
    if (navigator.clipboard?.writeText) {
      try {
        await Promise.race([
          navigator.clipboard.writeText(text),
          new Promise((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 1200)),
        ]);
        return true;
      } catch {
        /* fall through to the legacy path */
      }
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }

  async function copyLink(channel: Channel = "copy") {
    const copiedOk = await writeClipboard(shareText(campaignUrl));
    if (!copiedOk) {
      setError("تعذّر نسخ الرابط تلقائياً. يمكنكم نسخ عنوان الصفحة من شريط المتصفح.");
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 3200);
    await record(channel);
  }

  function messengerDialogUrl() {
    const redirect = encodeURIComponent(campaignUrl);
    return `https://www.facebook.com/dialog/send?app_id=${encodeURIComponent(
      MESSENGER_APP_ID,
    )}&link=${encodeURIComponent(campaignUrl)}&redirect_uri=${redirect}`;
  }

  async function shareMessenger() {
    setError(null);
    setNotice(null);

    if (MESSENGER_APP_ID) {
      const win = openInNewTab(messengerDialogUrl());
      if (win) {
        await record("messenger");
        setNotice("اختاروا المستلمين يدوياً في نافذة ماسنجر ثم أكملوا المشاركة.");
        return;
      }
    }

    if (typeof navigator.share === "function") {
      try {
        // `text` carries no URL: the share sheet appends the `url` field itself,
        // and duplicating it there is what put the link three times in Messenger.
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_MESSAGE,
          url: campaignUrl,
        });
        await record("messenger");
        return;
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      }
    }

    const copiedOk = await writeClipboard(shareText(campaignUrl));
    if (!copiedOk) {
      setError(
        `تعذّر نسخ نص المشاركة تلقائياً. الرابط المطلوب مشاركته هو ${campaignUrl}`,
      );
      return;
    }
    setNotice("تم نسخ رابط العرض ونص المشاركة. أرسلوهما يدوياً إلى من تختارونه في ماسنجر.");
    await record("messenger");
  }

  async function copyShortLink() {
    const copiedOk = await writeClipboard(shortUrl);
    if (!copiedOk) {
      setError(`تعذّر نسخ الرابط تلقائياً. الرابط المختصر هو ${shortUrl}`);
      return;
    }
    setShortCopied(true);
    window.setTimeout(() => setShortCopied(false), 3200);
    await record("copy");
  }

  function openFinalAd() {
    if (!FINAL_AD) return;
    window.location.href = FINAL_AD.url;
  }

  return (
    <div className="share">
      <div className="share__head">
        <span className="eyebrow">الخطوة 4 من 4</span>
        <h1 className="share__title">مشاركة العرض</h1>
        <p className="share__lead">
          شاركوا رابط العرض مع أصدقائكم وعائلاتكم للتعريف بهذه المبادرة.
        </p>
      </div>

      <section className="progress-card" aria-labelledby="progress-title" aria-busy={saving}>
        <div className="progress-head">
          <h2 className="progress-title" id="progress-title">
            تقدم المشاركة
          </h2>
          <span className="counter-chip num">
            {steps} من {TOTAL_STEPS}
          </span>
        </div>

        <div className="progress-meta">
          <span className="percent ltr-num">
            {percent}
            <small>%</small>
          </span>
          <span className="progress-caption">
            {complete ? "اكتملت جميع الخطوات" : `متبقٍ ${TOTAL_STEPS - steps} من الخطوات`}
          </span>
        </div>

        <div
          className="segments"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={steps}
          aria-valuetext={`${steps} من ${TOTAL_STEPS}`}
          aria-labelledby="progress-title"
        >
          {Array.from({ length: TOTAL_STEPS }, (_, index) => (
            <span
              className="segment"
              key={index}
              data-filled={index < steps}
              data-current={index === steps - 1 && !complete}
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="progress-note">
          أكملوا خطوات المشاركة للوصول إلى المرحلة النهائية. هذا العدّاد قائمة تحقق للتفاعل وليس
          تأكيداً لتسليم الرسائل: تُحتسب الخطوة عند بدء المشاركة منكم، ولا يفيد العدّاد وصول الرسالة
          أو قراءتها لدى المستلمين.
        </p>
      </section>

      <div className="share__actions">
        <a
          className="btn btn--whatsapp"
          href={`https://wa.me/?text=${encodeURIComponent(shareText(campaignUrl))}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => void record("whatsapp")}
        >
          <MessageCircle size={20} aria-hidden="true" />
          مشاركة عبر واتساب
        </a>

        <button
          type="button"
          className="btn btn--messenger"
          onClick={() => void shareMessenger()}
        >
          <MessageCircle size={20} aria-hidden="true" />
          مشاركة عبر ماسنجر
        </button>
      </div>

      <div className="share__tertiary">
        <button type="button" className="link-inline" onClick={() => void copyLink()}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? "تم نسخ رابط العرض ونص المشاركة" : "نسخ رابط العرض"}
        </button>
      </div>

      {error ? (
        <p className="inline-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </p>
      ) : null}

      {notice ? (
        <p className="inline-note" role="status">
          <Copy size={16} aria-hidden="true" />
          {notice}
        </p>
      ) : null}

      {complete ? (
        <div className="completion" role="status" aria-live="polite">
          <h2 className="completion__title">
            <Trophy size={22} aria-hidden="true" />
            تهانينا!
          </h2>
          <p className="completion__text">لقد أكملتم جميع خطوات المشاركة بنجاح.</p>
          <div className="share__tick-row" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }, (_, index) => (
              <span className="share__tick" key={index} data-on="true" />
            ))}
          </div>
        </div>
      ) : null}

      {complete ? (
        <section className="qr-card" aria-labelledby="qr-title">
          <div className="qr-card__head">
            <h2 className="qr-card__title" id="qr-title">
              <QrCode size={18} aria-hidden="true" />
              رمز المشاركة
            </h2>
            <p className="qr-card__lead">امسحوا الرمز بكاميرا الهاتف للوصول مباشرة إلى صفحة العرض.</p>
          </div>

          <div className="qr-card__body">
            <div
              className="qr-card__code"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <div className="qr-card__side">
              <span className="qr-card__label">الرابط المختصر للحملة</span>
              <code className="qr-card__link" dir="ltr">
                {shortUrl.replace(/^https?:\/\//, "")}
              </code>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void copyShortLink()}
                data-no-ad
              >
                {shortCopied ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                {shortCopied ? "تم نسخ الرابط المختصر" : "نسخ الرابط المختصر"}
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {complete ? (
        <div className="share__final">
          {FINAL_AD ? (
            <>
              <button
                type="button"
                className="btn btn--claim btn--block"
                onClick={openFinalAd}
                data-no-ad
              >
                <Gift size={20} aria-hidden="true" />
                احصل على 60GB مجانا
              </button>
              <p className="ad-disclosure">
                <Sparkles size={13} aria-hidden="true" />
                {FINAL_AD.disclosure} — يفتح عند النقر.
              </p>
            </>
          ) : (
            <Link className="btn btn--ghost btn--block" href="/">
              العودة إلى صفحة العرض
            </Link>
          )}
          <p className="progress-caption" style={{ textAlign: "center" }}>
            <CheckCircle2 size={13} aria-hidden="true" style={{ verticalAlign: "-2px" }} /> تم حفظ
            تقدمكم في هذا الجهاز وفي سجلات الحملة.
          </p>
        </div>
      ) : null}
    </div>
  );
}
