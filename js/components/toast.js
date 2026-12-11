import { escapeHtml } from "../utils/format.js";
import { getLayoutElements } from "../layout.js";

const MAX_TOASTS = 3;

// showToast
/**
 * Shows a transient toast notification. Keeps at most three; the oldest is removed first.
 * @param {string} [message="Success!"] - Toast message text.
 * @param {"success" | "error"} [type="success"] - Toast type for styling.
 * @param {number} [timeout=3000] - Auto-dismiss timeout in milliseconds.
 * @returns {void}
 */
export function showToast(
  message = "Success!",
  type = "success",
  timeout = 3000,
) {
  const root = getLayoutElements().toastRoot;
  if (!root) return;

  const el = document.createElement("div");

  const colorClasses =
    type === "error"
      ? "bg-red-100 border-red-300 text-red-900"
      : "bg-green-100 border-green-300 text-green-900";

  el.className = `
    pointer-events-auto max-w-sm w-full sm:w-auto
    rounded-lg border px-4 py-3 shadow
    flex items-start gap-3
    ${colorClasses}
  `;

  el.innerHTML = `
    <span class="flex-1 text-sm">${escapeHtml(String(message ?? ""))}</span>
    <button
      type="button"
      class="rounded-md border bg-white/60 px-2 text-xs hover:bg-white"
      aria-label="Close notification"
    >
      ✕
    </button>
  `;

  el.querySelector("button").addEventListener("click", () => el.remove());

  root.appendChild(el);

  while (root.children.length > MAX_TOASTS) {
    root.firstElementChild.remove();
  }

  if (timeout && timeout > 0) {
    setTimeout(() => el.remove(), timeout);
  }
}
