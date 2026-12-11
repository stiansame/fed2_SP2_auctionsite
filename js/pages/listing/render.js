// Listing page: small render helpers, one per part of the page. They only return HTML strings.
import { escapeHtml, escapeAttr, timeAgo } from "../../utils/format.js";
import { sortBidsDesc } from "../../utils/auction.js";
import { avatarHTML } from "../../components/avatar.js";

const BACK_LINK = `<a href="#/" class="btn-secondary hover:no-underline hover:font-semibold">← Listings</a>`;

// listingMessageHTML
/**
 * Renders a simple card with a heading and a message (loading and not-found states).
 * @param {string} heading - Card heading.
 * @param {string} message - Message under the heading.
 * @returns {string} HTML string.
 */
export function listingMessageHTML(heading, message) {
  return `
    <section class="card card-pad">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">${escapeHtml(heading)}</h1>
          <p class="text-sm text-brand-muted leading-relaxed">${escapeHtml(message)}</p>
        </div>
        ${BACK_LINK}
      </div>
    </section>
  `;
}

// listingErrorHTML
/**
 * Renders the error state shown when the listing could not be loaded.
 * @param {string} message - Error message.
 * @returns {string} HTML string.
 */
export function listingErrorHTML(message) {
  return `
    <section class="card card-pad">
      <h1 class="text-3xl font-semibold tracking-tight">Could not load listing</h1>
      <p class="text-sm text-brand-muted leading-relaxed">${escapeHtml(message)}</p>
      <a href="#/" class="btn-secondary mt-3 inline-flex hover:no-underline hover:font-semibold">
        Back to home
      </a>
    </section>
  `;
}

// sellerActionsHTML
/**
 * Renders the seller's Delete and Edit buttons.
 * @returns {string} HTML string.
 */
function sellerActionsHTML() {
  return `
    <div class="flex items-center gap-2">
      <button
        id="delete-listing-btn"
        type="button"
        class="btn-secondary inline-flex items-center gap-2
                bg-state-danger/30 text-black
                hover:bg-state-danger/90 hover:text-white"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" class="h-4 w-4">
          <path
            d="M6 5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1h2a1 1 0 1 1 0 2h-1.1l-.7 7.1A2 2 0 0 1 12.2 17H8.8a2 2 0 0 1-1.99-1.9L6.1 8H5a1 1 0 1 1 0-2h1V5zm2.1 3 0.7 7h3.2l0.7-7H8.1zM8 4a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H9A1 1 0 0 1 8 4z"
            fill="currentColor"
          />
        </svg>
        <span>Delete item</span>
      </button>
      <button
        id="edit-listing-btn"
        type="button"
        class="btn-secondary inline-flex items-center gap-2
                bg-state-warning/30 text-black
                hover:bg-state-warning/90 hover:text-white"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" class="h-4 w-4">
          <path
            d="M4 13.5V16h2.5l7-7-2.5-2.5-7 7zM14.9 7.1l-2-2a1 1 0 0 1 1.4-1.4l2 2a1 1 0 0 1-1.4 1.4z"
            fill="currentColor"
          />
        </svg>
        <span>Edit item</span>
      </button>
    </div>
  `;
}

// galleryHTML
/**
 * Renders the main image and, with more than one image, the thumbnail row.
 * @param {Array<{ url: string, alt: string }>} mediaItems - Listing images.
 * @param {string} title - Listing title, used as alt text fallback.
 * @returns {string} HTML string.
 */
function galleryHTML(mediaItems, title) {
  if (!mediaItems.length) {
    return `
      <div class="-mx-4 flex aspect-square items-center justify-center bg-slate-100 text-sm text-brand-muted sm:mx-0 sm:rounded-xl">
        No images provided.
      </div>
    `;
  }

  const thumbs = mediaItems
    .map(
      (m, idx) => `
        <button
          type="button"
          class="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
            idx === 0
              ? "border-brand-accent opacity-100"
              : "border-brand-border opacity-80 hover:opacity-100"
          }"
          data-media-index="${idx}"
          aria-label="Show image ${idx + 1}"
        >
          <img src="${escapeAttr(m.url)}" alt="" class="h-full w-full object-cover" loading="lazy" />
        </button>
      `,
    )
    .join("");

  return `
    <img
      id="main-listing-image"
      src="${escapeAttr(mediaItems[0].url)}"
      alt="${escapeAttr(mediaItems[0].alt || title)}"
      class="-mx-4 block aspect-square w-[calc(100%+2rem)] max-w-none bg-slate-100 object-cover sm:mx-0 sm:w-full sm:rounded-xl"
    />
    ${mediaItems.length > 1 ? `<div class="mt-3 flex gap-2 overflow-x-auto">${thumbs}</div>` : ""}
  `;
}

// timelineHTML
/**
 * Renders the time left line and the progress bar.
 * @param {{ ended: boolean, style: Object, timelineText: string, progress: number }} view - Listing view model.
 * @returns {string} HTML string.
 */
function timelineHTML({ ended, style, timelineText, progress }) {
  return `
    <div>
      <p class="flex items-center gap-1.5 text-sm font-medium ${style.text}">
        ${ended ? "" : `<span class="h-2 w-2 rounded-full ${style.dot}" aria-hidden="true"></span>`}
        ${escapeHtml(timelineText)}
      </p>
      <div
        class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label="Auction time elapsed"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${progress}"
      >
        <div class="h-full rounded-full ${style.bar}" style="width: ${progress}%"></div>
      </div>
    </div>
  `;
}

// sellerHTML
/**
 * Renders the "Sold by" line with the seller's avatar and profile link.
 * @param {{ sellerName: string, sellerHref: string, sellerAvatarUrl: string | null }} view - Listing view model.
 * @returns {string} HTML string.
 */
function sellerHTML({ sellerName, sellerHref, sellerAvatarUrl }) {
  return `
    <p class="flex items-center gap-2 text-sm text-brand-muted">
      Sold by
      <a href="${sellerHref}" class="inline-flex items-center gap-2 font-medium text-brand-ink hover:underline">
        ${avatarHTML(sellerAvatarUrl, "h-6 w-6")}
        ${escapeHtml(sellerName)}
      </a>
    </p>
  `;
}

// bidFormHTML
/**
 * Renders the bid form with quick-bid buttons.
 * @param {{ current: number, minBid: number, credit: number | null }} view - Listing view model.
 * @returns {string} HTML string.
 */
function bidFormHTML({ current, minBid, credit }) {
  const quickBids = [minBid, current + 5, current + 10]
    .map(
      (amount) =>
        `<button type="button" class="btn-secondary" data-quick-bid="${amount}" aria-label="Bid ${amount} credits">${amount}</button>`,
    )
    .join("");

  return `
    <form id="bid-form" class="mt-4 flex flex-col gap-3">
      <div class="grid grid-cols-3 gap-2">${quickBids}</div>
      <div class="flex gap-2">
        <label class="sr-only" for="bid-amount">Bid amount</label>
        <input class="form-control w-24" id="bid-amount" type="number" min="${minBid}" step="1" value="${minBid}" />
        <button class="btn-primary flex-1" type="submit">Place bid</button>
      </div>
      <p class="text-xs text-brand-muted">
        ${credit !== null ? `You have ${credit} credits. ` : ""}Bids can’t be withdrawn.
      </p>
    </form>
  `;
}

// bidBoxHTML
/**
 * Renders the bidding box: current bid, bid count and what the visitor can do.
 * @param {Object} view - Listing view model.
 * @returns {string} HTML string.
 */
function bidBoxHTML(view) {
  const { ended, current, bidCount, minBid, isLoggedIn, isSeller } = view;
  const action = ended
    ? `<p class="mt-3 text-sm text-brand-muted">This auction has ended.</p>`
    : !isLoggedIn
      ? `<button id="go-login-btn" type="button" class="btn-primary mt-4 w-full">Log in to bid</button>`
      : isSeller
        ? `<p class="mt-3 text-sm text-brand-muted">You can’t bid on your own listing.</p>`
        : bidFormHTML(view);

  return `
    <section class="mt-1 rounded-xl border border-brand-border bg-white p-4 shadow-soft" aria-label="Bidding">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-muted">
            ${ended ? "Final bid" : "Current bid"}
          </p>
          <p class="font-heading text-3xl font-semibold leading-tight text-brand-ink">
            ${current > 0 ? `${current} credits` : "No bids yet"}
          </p>
        </div>
        <div class="text-right text-sm text-brand-muted">
          <p>${bidCount} ${bidCount === 1 ? "bid" : "bids"}</p>
          ${ended ? "" : `<p>Min. ${minBid}</p>`}
        </div>
      </div>
      ${action}
    </section>
  `;
}

// bidHistoryHTML
/**
 * Renders the bid history table, highest bid first.
 * @param {Array<Object>} bids - Bids from the API.
 * @returns {string} HTML string, or an empty-state message.
 */
export function bidHistoryHTML(bids) {
  if (!bids.length)
    return `<p class="text-sm text-brand-muted">No bids yet.</p>`;

  const rows = sortBidsDesc(bids)
    .map((b) => {
      const name = b?.bidder?.name;
      const avatarUrl = b?.bidder?.avatar?.url;
      const bidder = name
        ? `<a href="#/profile/${encodeURIComponent(name)}" class="group flex items-center gap-2 hover:no-underline text-brand-accent">
             ${avatarHTML(avatarUrl, "h-8 w-8 border border-brand-border transition-colors group-hover:border-brand-accent")}
             <span class="group-hover:font-semibold">${escapeHtml(name)}</span>
           </a>`
        : `<div class="flex items-center gap-2">
             ${avatarHTML(avatarUrl, "h-8 w-8")}
             <span>—</span>
           </div>`;

      return `
        <tr class="border-t border-brand-border">
          <td class="p-3">${bidder}</td>
          <td class="p-3 font-semibold">${Number(b.amount || 0)} credits</td>
          <td class="p-3 text-brand-muted">${escapeHtml(b?.created ? timeAgo(b.created) : "")}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div class="mt-2 overflow-hidden rounded-lg border border-brand-border bg-white">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-left">
          <tr>
            <th class="p-3">Bidder</th>
            <th class="p-3">Amount</th>
            <th class="p-3">Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

// listingHTML
/**
 * Renders the whole listing page from its view model.
 * @param {Object} view - Listing view model from toListingView.
 * @returns {string} HTML string.
 */
export function listingHTML(view) {
  return `
    <article>
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        ${BACK_LINK}
        ${view.isSeller ? sellerActionsHTML() : ""}
      </div>

      <!-- Mobile: one column in reading order. Desktop: gallery + description left, info + bids right. -->
      <div class="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
        <div class="lg:col-start-1 lg:row-start-1">
          ${galleryHTML(view.mediaItems, view.title)}
        </div>

        <!-- INFO + BIDS (a plain wrapper on mobile so the description can sit between them) -->
        <div class="contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-6">
          <div class="flex flex-col gap-3">
            ${timelineHTML(view)}
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">${escapeHtml(view.title)}</h1>
            ${sellerHTML(view)}
            ${bidBoxHTML(view)}
          </div>

          <section class="order-last">
            <h2 class="text-xl font-semibold tracking-tight">Bid history</h2>
            ${bidHistoryHTML(view.bids)}
          </section>
        </div>

        <section class="lg:col-start-1 lg:row-start-2">
          <h2 class="text-xl font-semibold tracking-tight">Description</h2>
          <p class="mt-1 text-sm text-brand-muted">${
            view.description
              ? escapeHtml(view.description)
              : "No description provided."
          }</p>
        </section>
      </div>
    </article>
  `;
}
