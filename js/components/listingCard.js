// ./js/components/listingCard.js
import {
  formatTimeLeft,
  escapeHtml,
  timeAgo,
  escapeAttr,
} from "../utils/format.js";
import {
  isListingEnded,
  topBid,
  highestBidAmount,
  timeLeftUrgency,
  auctionProgress,
  URGENCY_STYLES,
} from "../utils/auction.js";
import { avatarHTML } from "./avatar.js";
import { getAuth } from "../state.js";

// safeImg
/**
 * Normalizes an image URL value to a safe string.
 * @param {unknown} url - Potential image URL value.
 * @returns {string} Valid URL string or an empty string.
 */
function safeImg(url) {
  return url && typeof url === "string" ? url : "";
}

// listingCardHTML
/**
 * Builds a listing card HTML string for use in grids and lists.
 * Mobile: a compact row with a square thumbnail. From sm: a vertical card with a 16:10 image.
 * @param {Object} listing - Listing object returned from the API.
 * @returns {string} HTML string for the listing card anchor.
 */
export function listingCardHTML(listing) {
  const id = listing?.id;
  const title = listing?.title ?? "Untitled";

  const endsAt = listing?.endsAt || listing?.ends_at || listing?.deadline;
  const ended = isListingEnded(listing);

  // Noroff listings often have `media: [{url: "..."}]` or `media: ["..."]`
  const media = listing?.media;
  const firstUrl =
    Array.isArray(media) && media.length
      ? typeof media[0] === "string"
        ? media[0]
        : media[0]?.url
      : "";

  const imgUrl = safeImg(firstUrl);
  // The title sits right under the image in the same link, so only use an alt that adds something.
  const mediaAlt = typeof media?.[0] === "object" ? media[0]?.alt || "" : "";
  const imgAlt = mediaAlt && mediaAlt !== title ? mediaAlt : "";
  const bids = Array.isArray(listing?.bids) ? listing.bids : [];
  const current = highestBidAmount(listing);
  const bidCount = listing?._count?.bids ?? bids.length;
  const hasBids = current > 0;

  const urgency = ended ? "ended" : timeLeftUrgency(endsAt);
  const style = URGENCY_STYLES[urgency];
  const progress = ended ? 100 : auctionProgress(listing?.created, endsAt);
  const timeText = ended ? "Ended" : `${formatTimeLeft(endsAt)} left`;

  const { user } = getAuth();
  const isLeading =
    !ended && !!user?.name && topBid(bids)?.bidder?.name === user.name;

  const sellerName = listing?.seller?.name || "";

  const dot = `<span class="h-2 w-2 shrink-0 rounded-full ${style.dot}" aria-hidden="true"></span>`;

  const price = ended
    ? hasBids
      ? `<p class="font-heading text-base font-semibold text-brand-ink sm:text-xl">Sold for ${current}</p>
         <p class="text-xs text-brand-muted">${bidCount} ${bidCount === 1 ? "bid" : "bids"}</p>`
      : `<p class="font-heading text-base font-semibold text-brand-ink">No bids</p>
         <p class="text-xs text-brand-muted">Not sold</p>`
    : hasBids
      ? `<p class="font-heading text-base font-semibold text-brand-ink sm:text-xl">${current} credits</p>
         <p class="text-xs text-brand-muted">${bidCount} ${bidCount === 1 ? "bid" : "bids"}</p>`
      : `<p class="font-heading text-base font-semibold text-brand-ink">No bids yet</p>
         <p class="text-xs text-brand-muted">Be the first</p>`;

  return `
    <a
      href="#/listing/${id}"
      class="group grid grid-cols-[6.5rem_1fr] gap-3 rounded-xl border border-brand-border bg-white p-2
             text-brand-ink no-underline transition hover:border-brand-accent hover:no-underline hover:shadow-lg
             sm:flex sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0 ${ended ? "opacity-75" : ""}"
    >
      <div class="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-slate-100 sm:aspect-[16/10] sm:rounded-none">
        ${
          imgUrl
            ? `<img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(imgAlt)}" class="h-full w-full object-cover ${ended ? "grayscale" : ""}" loading="lazy" />`
            : `<span class="text-xs text-brand-muted">No image</span>`
        }
        <span class="absolute left-2 top-2 hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium shadow sm:inline-flex ${
          ended ? "bg-slate-900/85 text-white" : `bg-white/95 ${style.text}`
        }">${ended ? "" : dot}${escapeHtml(timeText)}</span>
      </div>

      <div class="flex min-w-0 flex-col py-1 sm:flex-1 sm:p-4">
        <h3 class="line-clamp-2 text-base font-semibold text-brand-ink">${escapeHtml(title)}</h3>
        <p class="mt-1 flex items-center gap-1.5 text-xs font-medium sm:hidden ${style.text}">${dot}${escapeHtml(timeText)}</p>

        <div class="mt-3 hidden h-1 overflow-hidden rounded bg-slate-200 sm:block" aria-hidden="true">
          <div class="h-full rounded ${style.bar}" style="width: ${progress}%"></div>
        </div>

        <div class="mt-auto pt-2 sm:mb-4 sm:mt-3 sm:pt-0">
          <div class="flex items-baseline justify-between gap-2 [&>p]:leading-snug">
            ${price}
          </div>
          ${
            isLeading
              ? `<p class="mt-1 text-xs font-medium text-green-700">✓ You are leading</p>`
              : ""
          }
        </div>

        ${
          sellerName
            ? `<div class="hidden items-center gap-2 border-t border-brand-border pt-3 text-xs text-brand-muted sm:mt-auto sm:flex">
                 ${avatarHTML(listing?.seller?.avatar?.url, "h-5 w-5")}
                 <span class="truncate">${escapeHtml(sellerName)}</span>
               </div>`
            : ""
        }
      </div>
    </a>
  `;
}

const BID_CARD_CLASSES =
  "card card-pad flex gap-3 items-center border border-brand-border hover:border-brand-accent transition-colors";

/** Label and badge colours for each bid status from enrichBidsWithStatus. */
const BID_STATUS = {
  won: {
    label: "Won",
    classes: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  lost: {
    label: "Lost",
    classes: "bg-slate-100 text-slate-600 border-slate-200",
  },
  leading: {
    label: "Leading",
    classes: "bg-blue-100 text-blue-800 border-blue-200",
  },
  outbid: {
    label: "Outbid",
    classes: "bg-amber-100 text-amber-800 border-amber-200",
  },
};

// bidCardHTML
/**
 * Builds a bid history card HTML string for a single bid.
 * @param {Object} bid - Bid object enriched with listing and status info.
 * @returns {string} HTML string for the bid card.
 */
export function bidCardHTML(bid) {
  const amount = Number(bid?.amount || 0);
  const created = bid?.created || null;
  const listing = bid?.listing ?? {};
  const listingTitle = listing?.title || "Listing";
  const listingId = listing?.id ?? null;

  const mediaArray = Array.isArray(listing?.media) ? listing.media : [];
  const thumb = mediaArray[0] ?? null;
  const thumbUrl = thumb?.url || "";
  const thumbAlt = thumb?.alt || listingTitle;

  const timeText = created ? timeAgo(created) : "";

  // endsAt -> for "Ends in" time left
  const endsAt =
    listing?.endsAt || listing?.ends_at || listing?.deadline || null;
  const endsInText = endsAt ? formatTimeLeft(endsAt) : "";

  const status = BID_STATUS[bid?._status];
  const badgeHtml = status
    ? `<span class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${status.classes}">
         ${status.label}
       </span>`
    : "";

  // A card without a listing id cannot link anywhere, so it renders as a plain article.
  const open = listingId
    ? `<a href="#/listing/${listingId}" class="${BID_CARD_CLASSES} no-underline hover:no-underline text-brand-accent">`
    : `<article class="${BID_CARD_CLASSES}">`;
  const close = listingId ? "</a>" : "</article>";

  return `
    ${open}
      <div class="h-16 w-16 rounded-md overflow-hidden bg-slate-200 flex-shrink-0">
        ${
          thumbUrl
            ? `<img src="${escapeAttr(thumbUrl)}" alt="${escapeAttr(thumbAlt)}" class="h-full w-full object-cover" />`
            : `<div class="h-full w-full flex items-center justify-center text-xs text-brand-muted">No image</div>`
        }
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2 mb-1">
          <h3 class="font-semibold text-sm break-words">
            ${escapeHtml(listingTitle)}
          </h3>
          ${badgeHtml}
        </div>
        <p class="text-sm text-brand-muted">
          Bid: <span class="font-semibold">${amount} Credits</span>
        </p>
        ${
          endsInText
            ? `<p class="text-xs text-brand-muted">
                 Ends in ${escapeHtml(endsInText)}
               </p>`
            : ""
        }
        <p class="text-xs text-brand-muted">
          Bid placed ${escapeHtml(timeText)}
        </p>
      </div>
    ${close}
  `;
}
