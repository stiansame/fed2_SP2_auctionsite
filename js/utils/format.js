// Pure text and date formatting helpers.

// escapeHtml
/**
 * Escapes a string for safe insertion into HTML content.
 * @param {string} str - Raw string value.
 * @returns {string} Escaped HTML-safe string.
 */
export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// escapeAttr
/**
 * Escapes a string for safe use inside HTML attributes.
 * @param {string} str - Raw attribute value.
 * @returns {string} Escaped attribute-safe value.
 */
export function escapeAttr(str) {
  return escapeHtml(str).replaceAll("\n", "");
}

// timeAgo
/**
 * Formats an ISO datetime as a human-readable "time ago" string.
 * @param {string} isoString - ISO 8601 datetime string.
 * @returns {string} Human-friendly relative time label.
 */
export function timeAgo(isoString) {
  try {
    const then = new Date(isoString).getTime();
    const now = Date.now();
    if (Number.isNaN(then)) return "";

    const diffMs = Math.max(0, now - then);
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? "" : "s"} ago`;
    if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? "" : "s"} ago`;
    if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? "" : "s"} ago`;

    const months = Math.floor(diffDay / 30);
    if (months < 12) {
      return `${months} month${months === 1 ? "" : "s"} ago`;
    }

    const years = Math.floor(months / 12);
    return `${years} year${years === 1 ? "" : "s"} ago`;
  } catch {
    return "";
  }
}

// formatTimeLeft
/**
 * Formats the remaining time until an end date as a short label.
 * @param {string} endsAt - ISO 8601 end datetime string.
 * @returns {string} Remaining time label, or "Ended" if already passed.
 */
export function formatTimeLeft(endsAt) {
  if (!endsAt) return "";

  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) return "";

  const diffMs = end.getTime() - Date.now();

  if (diffMs <= 0) {
    return "Ended";
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

// formatEndDate
/**
 * Formats an end date like "Thu 10 Dec, 12:04".
 * @param {string} endsAt - ISO 8601 end datetime string.
 * @returns {string} Short local date and time, or an empty string if invalid.
 */
export function formatEndDate(endsAt) {
  const d = new Date(endsAt);
  if (!Number.isFinite(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// toLocalDateTimeValue
/**
 * Converts an ISO date string into a value for a datetime-local input.
 * @param {string | null} iso - ISO 8601 datetime string.
 * @returns {string} Local datetime in "YYYY-MM-DDTHH:mm" format, or an empty string.
 */
export function toLocalDateTimeValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
