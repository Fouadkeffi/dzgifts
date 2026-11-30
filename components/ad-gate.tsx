"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { FIRST_INTERACTION_AD, type AdPlacement } from "@/lib/advertising";
import { openInNewTab } from "@/lib/open-tab";

const KEY = "at24:first-ad";

/**
 * Opens nothing while no placement is configured. The listener is attached
 * only when a first-interaction placement exists, so an ad-free build runs no
 * advertising code at all.
 */
export function FirstInteractionAd() {
  const [blocked, setBlocked] = useState<AdPlacement | null>(null);
  const noteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ad = FIRST_INTERACTION_AD;
    if (!ad) return;

    function onClick(event: MouseEvent) {
      if (!ad) return;
      const target = event.target as Element | null;
      if (target?.closest("[data-no-ad]")) return;
      if (target?.closest("a, button")) {
        if (window.sessionStorage.getItem(KEY) === "done") return;
        const win = openInNewTab(ad.url);
        window.sessionStorage.setItem(KEY, "done");
        if (!win) setBlocked(ad);
      }
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (blocked) noteRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [blocked]);

  if (!blocked) return null;

  return (
    <div className="ad-note" ref={noteRef} role="status" aria-live="polite">
      <Sparkles className="toast__icon" size={18} aria-hidden="true" />
      <div className="toast__body">
        <strong>تعذّر فتح النافذة الإعلانية تلقائياً</strong>
        <span>
          يمكنكم فتح عرض الشريك يدوياً:{" "}
          <a href={blocked.url} target="_blank" rel="noopener noreferrer" data-no-ad>
            {blocked.label}
          </a>
        </span>
      </div>
      <button
        type="button"
        className="toast__close"
        aria-label="إغلاق التنبيه"
        onClick={() => setBlocked(null)}
        data-no-ad
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
