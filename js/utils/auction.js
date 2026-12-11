// Pure auction helpers: status, bids, urgency and progress.

// isEnded
/**
 * Determines whether a given ISO date has already passed.
 * @param {string} isoString - ISO 8601 datetime string.
 * @returns {boolean} True if the date is in the past or invalid.
 */
export function isEnded(isoString) {
  const d = new Date(isoString);
  return Number.isFinite(d.getTime()) ? d.getTime() <= Date.now() : false;
}

// isListingEnded
/**
 * Determines whether a listing has ended. Trusts Noroff's `_active` flag when present, otherwise the end date.
 * @param {{ _active?: boolean, endsAt?: string, ends_at?: string, deadline?: string }} listing - Listing from the API.
 * @returns {boolean} True if the listing has ended.
 */
export function isListingEnded(listing) {
  if (typeof listing?._active === "boolean") return !listing._active;
  return isEnded(listing?.endsAt || listing?.ends_at || listing?.deadline);
}

// sortBidsDesc
/**
 * Returns a copy of the bids sorted from highest to lowest amount.
 * @param {Array<{ amount: number }>} [bids=[]] - Bids from the API.
 * @returns {Array<{ amount: number }>} Sorted copy; the original array is left untouched.
 */
export function sortBidsDesc(bids = []) {
  if (!Array.isArray(bids)) return [];
  return [...bids].sort(
    (a, b) => Number(b.amount || 0) - Number(a.amount || 0),
  );
}

// topBid
/**
 * Returns the highest bid, or null when there are no bids.
 * @param {Array<{ amount: number }>} [bids=[]] - Bids from the API.
 * @returns {Object | null} The highest bid.
 */
export function topBid(bids = []) {
  return sortBidsDesc(bids)[0] ?? null;
}

// highestBidAmount
/**
 * Returns the highest bid amount from a listing-like object.
 * @param {{ bids?: Array<{ amount: number }>, _bids?: Array<{ amount: number }> }} listing - Listing with bids.
 * @returns {number} Highest bid amount, or 0 if there are no bids.
 */
export function highestBidAmount(listing) {
  const bids = listing?.bids || listing?._bids || [];
  if (!Array.isArray(bids) || bids.length === 0) return 0;
  return Math.max(...bids.map((b) => Number(b.amount || 0)));
}

// timeLeftUrgency
/**
 * Classifies how close an auction is to its end.
 * @param {string} endsAt - ISO 8601 end datetime string.
 * @returns {"ended" | "critical" | "soon" | "normal"} Under 1 hour is critical, under 24 hours is soon.
 */
export function timeLeftUrgency(endsAt) {
  const end = new Date(endsAt).getTime();
  if (!Number.isFinite(end)) return "normal";
  const msLeft = end - Date.now();
  if (msLeft <= 0) return "ended";
  if (msLeft < 60 * 60 * 1000) return "critical";
  if (msLeft < 24 * 60 * 60 * 1000) return "soon";
  return "normal";
}

/** Tailwind classes for each urgency level: text colour, dot and progress bar. */
export const URGENCY_STYLES = {
  critical: { text: "text-red-700", dot: "bg-red-600", bar: "bg-red-600" },
  soon: { text: "text-amber-800", dot: "bg-amber-500", bar: "bg-amber-500" },
  normal: {
    text: "text-brand-ink",
    dot: "bg-brand-accent",
    bar: "bg-brand-accent",
  },
  ended: { text: "text-brand-muted", dot: "bg-slate-400", bar: "bg-slate-400" },
};

// auctionProgress
/**
 * Returns how much of the auction time has passed, as a whole percentage.
 * @param {string} created - ISO 8601 creation datetime string.
 * @param {string} endsAt - ISO 8601 end datetime string.
 * @returns {number} 2–100; at least 2 so a fresh auction still shows a sliver of bar.
 */
export function auctionProgress(created, endsAt) {
  const start = new Date(created).getTime();
  const end = new Date(endsAt).getTime();
  if (!Number.isFinite(end)) return 2;
  if (Date.now() >= end) return 100;
  if (!Number.isFinite(start) || end <= start) return 2;
  const pct = ((Date.now() - start) / (end - start)) * 100;
  return Math.round(Math.min(100, Math.max(2, pct)));
}
