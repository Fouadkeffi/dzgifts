"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCircle2 } from "lucide-react";

const STEPS = [
  "التحقق من صيغة رقم الهاتف",
  "تسجيل المشاركة في الحملة",
  "تجهيز خطوة مشاركة العرض",
];

/**
 * The server has already found the record, so the confirmation is the initial
 * render: the page is correct even if the browser never hydrates. Once
 * hydrated, the three registration ticks replay as a short animation while the
 * confirmation itself stays put (it never flips back to a waiting state).
 */
export function ProcessingView({ id, phoneMasked }: { id: string; phoneMasked: string }) {
  const [stageIndex, setStageIndex] = useState(STEPS.length);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = (index: number) => {
      if (cancelled) return;
      setStageIndex(index);
      if (index < STEPS.length) {
        timer = setTimeout(() => tick(index + 1), 320);
      }
    };

    setStageIndex(0);
    timer = setTimeout(() => tick(1), 320);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id]);

  return (
    <div className="panel panel--wide" aria-live="polite">
      <div className="processing">
        <span className="orb" data-done="true" aria-hidden="true">
          <Check size={38} color="var(--accent-bright)" strokeWidth={3} className="check-pop" />
        </span>

        <h1 className="processing__title">تم إكمال هذه المرحلة بنجاح.</h1>
        <p className="processing__text">
          {phoneMasked ? `تم تسجيل الرقم ${phoneMasked}. ` : ""}
          يمكنكم الآن الانتقال إلى خطوة مشاركة العرض.
        </p>

        <div className="stage-list">
          {STEPS.map((label, index) => {
            const state = index < stageIndex ? "done" : index === stageIndex ? "active" : "idle";
            return (
              <div className="stage" data-state={state} key={label}>
                <span className="stage__dot" aria-hidden="true">
                  {state === "done" ? <Check size={10} strokeWidth={4} color="var(--accent-ink)" /> : null}
                </span>
                {label}
              </div>
            );
          })}
        </div>

        <div style={{ display: "grid", gap: ".6rem", width: "100%", maxWidth: 320 }}>
          <Link href={`/share?id=${id}`} className="btn btn--primary btn--block">
            متابعة إلى مشاركة العرض
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <p className="progress-caption" style={{ display: "inline-flex", gap: ".4rem", justifyContent: "center" }}>
            <CheckCircle2 size={14} aria-hidden="true" />
            لا يتضمن هذا الموقع أي تحقق من الاشتراك لدى المتعامل.
          </p>
        </div>
      </div>
    </div>
  );
}
