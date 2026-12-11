// Listing page: turns an API listing into the values the page renders (pure, no DOM).
import {
  isEnded,
  highestBidAmount,
  timeLeftUrgency,
  auctionProgress,
  URGENCY_STYLES,
} from "../../utils/auction.js";
import { formatTimeLeft, formatEndDate } from "../../utils/format.js";

// toMediaItems
/**
 * Normalizes listing media to `{ url, alt }` objects and drops entries without a URL.
 * @param {Array<string | { url?: string, alt?: string }> | undefined} media - Media from the API.
 * @returns {Array<{ url: string, alt: string }>} Media items.
 */
export function toMediaItems(media) {
  if (!Array.isArray(media)) return [];
  return media
    .map((m) => (typeof m === "string" ? { url: m, alt: "" } : (m ?? {})))
    .filter((m) => m.url);
}

// toListingView
/**
 * Builds the view model for the listing page.
 * @param {Object} listing - Listing from the API (with bids and seller).
 * @param {{ isLoggedIn: boolean, user: Object | null }} auth - Current auth state from getAuth.
 * @returns {Object} Values the render helpers need.
 */
export function toListingView(listing, { isLoggedIn, user }) {
  const endsAt = listing?.endsAt ?? null;
  const ended = isEnded(endsAt);
  const bids = Array.isArray(listing?.bids) ? listing.bids : [];
  const current = highestBidAmount(listing);
  const urgency = ended ? "ended" : timeLeftUrgency(endsAt);
  const sellerName =
    listing?.seller?.name ?? listing?.seller?.email ?? "Unknown seller";

  return {
    title: listing?.title ?? "Untitled",
    description: listing?.description ?? "",
    endsAt,
    ended,
    bids,
    current,
    bidCount: listing?._count?.bids ?? bids.length,
    minBid: current + 1,
    sellerName,
    sellerHref: `#/profile/${encodeURIComponent(sellerName)}`,
    sellerAvatarUrl: listing?.seller?.avatar?.url || null,
    mediaItems: toMediaItems(listing?.media),
    isLoggedIn: !!isLoggedIn,
    credit: typeof user?.credit === "number" ? user.credit : null,
    isSeller:
      !!isLoggedIn && !!user?.name && listing?.seller?.name === user.name,
    style: URGENCY_STYLES[urgency],
    progress: ended ? 100 : auctionProgress(listing?.created, endsAt),
    timelineText: ended
      ? `Ended ${formatEndDate(endsAt)}`
      : `Ends in ${formatTimeLeft(endsAt)} · ${formatEndDate(endsAt)}`,
  };
}
