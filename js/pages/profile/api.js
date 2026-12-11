// Profile page: fetching everything the profile page shows.
import { apiGet } from "../../api.js";
import { enrichBidsWithStatus } from "./model.js";

const dataOf = (res) => res?.data ?? res;

// fetchProfileData
/**
 * Fetches a profile with its listings, and for your own profile also wins and bids.
 * Bids get a `_status` (won/lost/leading/outbid) from the full listings they belong to.
 * @param {string} name - Profile name.
 * @param {boolean} isSelf - True when this is the logged-in user's own profile.
 * @returns {Promise<{ profile: Object, listings: Array<Object>, wins: Array<Object>, bids: Array<Object> }>} Profile data.
 */
export async function fetchProfileData(name, isSelf) {
  const [profileRes, listingsRes, winsRes, bidsRes] = await Promise.all([
    apiGet(`/profiles/${name}`),
    apiGet(`/profiles/${name}/listings`, { query: { _bids: true } }),
    isSelf
      ? apiGet(`/profiles/${name}/wins`, { query: { _bids: true } })
      : Promise.resolve([]),
    isSelf
      ? apiGet(`/profiles/${name}/bids`, { query: { _listings: true } })
      : Promise.resolve([]),
  ]);

  const rawBids = dataOf(bidsRes) ?? [];

  // The bids endpoint does not include other people's bids, so fetch each listing once.
  const listingIds = [
    ...new Set(rawBids.map((b) => b?.listing?.id).filter(Boolean)),
  ];
  const fullListings = await Promise.all(
    listingIds.map((id) =>
      apiGet(`/listings/${id}`, { query: { _seller: true, _bids: true } }).then(
        dataOf,
      ),
    ),
  );
  const listingMap = new Map(
    fullListings.filter((l) => l?.id).map((l) => [l.id, l]),
  );

  return {
    profile: dataOf(profileRes),
    listings: dataOf(listingsRes) ?? [],
    wins: dataOf(winsRes) ?? [],
    bids: enrichBidsWithStatus(rawBids, listingMap, name),
  };
}
