/**
 * Opens a destination in a new tab and detaches it from this page.
 *
 * `window.open(url, "_blank", "noopener")` is deliberately avoided: browsers
 * return `null` for it even when the tab does open, which makes callers treat a
 * successful open as a blocked popup. Opening first and then clearing
 * `opener` keeps the isolation and still reports whether the tab opened.
 */
export function openInNewTab(url: string): Window | null {
  const win = window.open(url, "_blank");
  if (win) {
    try {
      win.opener = null;
    } catch {
      /* some browsers refuse the assignment once the document is cross-origin */
    }
  }
  return win;
}
