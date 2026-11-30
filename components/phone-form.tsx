"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Lock, Smartphone } from "lucide-react";
import { normalizeAlgerianPhone } from "@/lib/phone";

export type PhoneError = "empty" | "format" | "server";

const MESSAGES: Record<PhoneError, string> = {
  empty: "يرجى إدخال رقم الهاتف.",
  format: "يرجى التحقق من صحة رقم الهاتف المدخل.",
  server: "تعذّر إكمال الطلب. يرجى المحاولة مرة أخرى.",
};

export function PhoneForm({ initialError = null }: { initialError?: PhoneError | null }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<PhoneError | null>(initialError);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError("empty");
      return;
    }

    const normalized = normalizeAlgerianPhone(phone);
    if (!normalized.ok) {
      setError("format");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      if (!response.ok) throw new Error("request_failed");
      const submission = (await response.json()) as { id: string };
      router.push(`/processing?id=${submission.id}`);
    } catch {
      setError("server");
      setBusy(false);
    }
  }

  return (
    <form
      className="form"
      action="/processing"
      method="get"
      onSubmit={onSubmit}
      noValidate
    >
      <div className="field">
        <label className="field__label" htmlFor="phone">
          رقم الهاتف
        </label>
        <div className="input-shell" data-invalid={error ? "true" : "false"}>
          <span className="input-prefix" aria-hidden="true">
            DZ <em>+213</em>
          </span>
          <input
            id="phone"
            name="phone"
            type="tel"
            className="phone-input"
            placeholder="أدخل رقم هاتفك"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={20}
            required
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "phone-error" : "phone-hint"}
          />
        </div>
        <p className="field__hint" id="phone-hint">
          مثال: 0555 12 34 56 — الأرقام التي تبدأ بـ 05 أو 06 أو 07.
        </p>
        {error ? (
          <p className="field__error" id="phone-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            {MESSAGES[error]}
          </p>
        ) : null}
      </div>

      <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
        {busy ? (
          <>
            <span className="spinner" aria-hidden="true" />
            جارٍ التحقق...
          </>
        ) : (
          <>
            متابعة
            <ArrowLeft size={18} aria-hidden="true" />
          </>
        )}
      </button>

      {busy ? (
        <p className="privacy-note" role="status">
          يرجى الانتظار، جارٍ معالجة طلبكم.
        </p>
      ) : null}

      <p className="privacy-note">
        <Lock size={15} aria-hidden="true" />
        يُحفظ رقمك لإتمام المشاركة في الحملة فقط، ولا يُشارك مع أي طرف آخر.
      </p>
    </form>
  );
}

export function PhoneHead() {
  return (
    <div className="panel__head">
      <span className="ad-card__icon" aria-hidden="true" style={{ color: "var(--accent-bright)" }}>
        <Smartphone size={20} />
      </span>
      <h1 className="panel__title">رقم الهاتف</h1>
      <p className="panel__lead">
        يرجى إدخال رقم الهاتف بالصيغة الجزائرية الصحيحة للمتابعة.
      </p>
    </div>
  );
}
