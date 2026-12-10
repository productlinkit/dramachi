// Modal focus helpers shared by the player and the sheets.

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// What Tab can actually reach inside root, in order. A radio group counts once (its checked radio, else its first).
export function focusables(root) {
  const seen = new Set();
  return [...root.querySelectorAll(FOCUSABLE)].filter((el) => {
    if (el.closest("[hidden], [inert]") || !el.getClientRects().length) return false;
    if (el.type === "radio" && el.name) {
      const group = root.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`);
      const pick = [...group].find((r) => r.checked) || group[0];
      if (el !== pick || seen.has(el.name)) return false;
      seen.add(el.name);
    }
    return true;
  });
}

// Keep Tab and Shift+Tab inside root: from the last control back to the first, and the other way.
export function trapTab(e, root) {
  if (e.key !== "Tab" || !root) return;
  const list = focusables(root);
  if (!list.length) { e.preventDefault(); return; }
  const first = list[0], last = list[list.length - 1], at = document.activeElement;
  if (!root.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
}

// Make everything beside `layer` inert. Counted, so a sheet and the player can overlap without one
// un-inerting what the other still needs blocked. The toast stays live so its link can be used.
const locks = new WeakMap();
export function inertSiblings(layer) {
  const others = [...layer.parentElement.children].filter((el) => el !== layer && !el.matches(".toast"));
  others.forEach((el) => { locks.set(el, (locks.get(el) || 0) + 1); el.inert = true; });
  return () => others.forEach((el) => {
    const n = (locks.get(el) || 1) - 1;
    locks.set(el, n);
    if (n <= 0) el.inert = false;
  });
}

// Send focus back to whatever opened a modal; if that control is gone, to the main landmark.
export function returnFocus(el) {
  const target = el && document.contains(el) && !el.closest("[inert]") ? el : document.getElementById("main");
  target?.focus({ preventScroll: true });
}
