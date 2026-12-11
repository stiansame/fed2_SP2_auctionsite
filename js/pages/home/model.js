// Home page: pure helpers for building the API request and filtering/sorting the results.
import { isListingEnded } from "../../utils/auction.js";

export const PAGE_SIZE = 9;

// toTime
/**
 * Turns a date value into a comparable timestamp.
 * @param {string | undefined} value - Date string from the API.
 * @param {number} fallback - Value to use when the date is missing or invalid.
 * @returns {number} Milliseconds since epoch, or the fallback.
 */
function toTime(value, fallback) {
  const t = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(t) ? t : fallback;
}

// bidCount
/**
 * Returns the number of bids on a listing, from `_count` or the bids array.
 * @param {Object} item - Listing from the API.
 * @returns {number} Number of bids.
 */
function bidCount(item) {
  const fromCount =
    typeof item?._count?.bids === "number" ? item._count.bids : 0;
  return fromCount || (Array.isArray(item?.bids) ? item.bids.length : 0);
}

/** Compare functions for the three sort modes in the UI. */
const SORTERS = {
  // Ending soon: least time left first
  ends_asc: (a, b) =>
    toTime(a?.endsAt || a?.ends_at || a?.deadline, Infinity) -
    toTime(b?.endsAt || b?.ends_at || b?.deadline, Infinity),
  // Most bids first
  bids_desc: (a, b) => bidCount(b) - bidCount(a),
  // Newest first
  created_desc: (a, b) =>
    toTime(b?.created || b?.createdAt, 0) -
    toTime(a?.created || a?.createdAt, 0),
};

// buildListingsRequest
/**
 * Builds the API path and query for the current search, sort, status and page.
 * Search uses /listings/search, except for "ended", which the search endpoint cannot filter.
 * @param {{ q: string, sort: string, status: "all" | "active" | "ended", page: number }} state - Current home page state.
 * @returns {{ path: string, query: Object }} Path and query for apiGet.
 */
export function buildListingsRequest({ q, sort, status, page }) {
  const useSearch = !!q && status !== "ended";
  // The API cannot sort by bids, so "Most bids" asks for newest and sorts client-side.
  const [sortKey, sortOrder] =
    sort === "ends_asc" ? ["endsAt", "asc"] : ["created", "desc"];

  const query = {
    ...(useSearch && { q }),
    sort: sortKey,
    sortOrder,
    _seller: true,
    _bids: true,
    limit: PAGE_SIZE,
    page,
  };
  // A hint for the API; results are still filtered client-side.
  if (status === "active") query._active = true;
  if (status === "ended") query._active = false;

  return { path: useSearch ? "/listings/search" : "/listings", query };
}

// filterListings
/**
 * Applies the status filter, the text filter for ended listings, and the selected sort.
 * @param {Array<Object>} list - Listings from the API.
 * @param {{ q: string, sort: string, status: "all" | "active" | "ended" }} state - Current home page state.
 * @returns {Array<Object>} New filtered and sorted array.
 */
export function filterListings(list, { q, sort, status }) {
  const qLower = q.toLowerCase();
  return list
    .filter(
      (item) =>
        status === "all" || isListingEnded(item) === (status === "ended"),
    )
    .filter(
      (item) =>
        status !== "ended" ||
        !q ||
        (item?.title || "").toLowerCase().includes(qLower) ||
        (item?.description || "").toLowerCase().includes(qLower),
    )
    .sort(SORTERS[sort] || SORTERS.created_desc);
}
