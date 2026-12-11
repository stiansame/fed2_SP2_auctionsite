// Profile page: pure transformations of API data (no DOM, no fetching).
import { isEnded, topBid } from "../../utils/auction.js";

// bidStatus
/**
 * Works out where a user's bid stands on a listing.
 * @param {Object | null | undefined} listing - Full listing with bids.
 * @param {string} userName - The bidder whose status is wanted.
 * @returns {"won" | "lost" | "leading" | "outbid" | null} Status, or null when the listing or its bids are unknown.
 */
export function bidStatus(listing, userName) {
  const top = topBid(listing?.bids);
  if (!top) return null;

  const isTopBidder = top.bidder?.name === userName;
  if (isEnded(listing.endsAt)) return isTopBidder ? "won" : "lost";
  return isTopBidder ? "leading" : "outbid";
}

// enrichBidsWithStatus
/**
 * Adds a `_status` field to each of a user's bids.
 * @param {Array<Object>} bids - The user's bids from the API.
 * @param {Map<string, Object>} listingMap - Listing id to full listing (with bids).
 * @param {string} userName - Name of the user whose bids are shown.
 * @returns {Array<Object>} Copies of the bids with `_status` added.
 */
export function enrichBidsWithStatus(bids, listingMap, userName) {
  if (!Array.isArray(bids)) return [];
  return bids.map((bid) => ({
    ...bid,
    _status: bidStatus(listingMap.get(bid?.listing?.id), userName),
  }));
}

// isValidUrl
/**
 * Validates that a string is an HTTP or HTTPS URL.
 * @param {string} value - URL string to validate.
 * @returns {boolean} True if the value is a valid http(s) URL.
 */
export function isValidUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
