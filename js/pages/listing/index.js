// Listing page: fetches the listing, renders it and wires the events.
import { apiGet, apiPost } from "../../api.js";
import { getAuth, maybeRefreshCredit } from "../../state.js";
import { navigate } from "../../router.js";
import {
  showFeedback,
  hideFeedback,
  showError,
} from "../../components/feedback.js";
import { showToast } from "../../components/toast.js";
import { setPageTitle } from "../../layout.js";
import { toListingView } from "./model.js";
import { listingHTML, listingMessageHTML, listingErrorHTML } from "./render.js";
import { editListingModalHTML, setupSellerActions } from "./edit.js";

// listingPage
/**
 * Renders a single listing page, including bids, media, and actions.
 * @param {{ params?: { id?: string }, mountEl?: HTMLElement }} options - Router view options and route params.
 * @returns {Promise<void>}
 */
export async function listingPage({ params, mountEl }) {
  hideFeedback();

  const mount = mountEl;
  if (!mount) return;

  const id = params?.id;
  if (!id) {
    showFeedback("Missing listing id.");
    navigate("/");
    return;
  }

  mount.innerHTML = listingMessageHTML("Listing", "Loading…");

  try {
    const res = await apiGet(`/listings/${id}`, {
      query: { _bids: true, _seller: true },
    });
    const listing = res?.data ?? res;

    if (!listing) {
      showFeedback("Listing not found.");
      mount.innerHTML = listingMessageHTML(
        "Not found",
        "This listing does not exist.",
      );
      return;
    }

    const view = toListingView(listing, getAuth());
    const rerender = () => listingPage({ params, mountEl: mount });

    setPageTitle(`ITEM | ${view.title}`);
    mount.innerHTML =
      listingHTML(view) + (view.isSeller ? editListingModalHTML(view) : "");

    setupBidding(mount, id, view.current, rerender);
    setupGallery(mount, view.mediaItems, view.title);
    if (view.isSeller) setupSellerActions(mount, id, view.mediaItems, rerender);
  } catch (err) {
    console.error(err);
    showFeedback(err?.message || "Failed to load listing.");
    mount.innerHTML = listingErrorHTML(err?.message || "Unknown error");
  }
}

// setupBidding
/**
 * Wires the "Log in to bid" button, the quick bids and the bid form.
 * @param {HTMLElement} mount - Element the listing page is rendered in.
 * @param {string} id - Listing id.
 * @param {number} current - Current highest bid.
 * @param {() => Promise<void>} rerender - Reloads the listing page after a bid.
 * @returns {void}
 */
function setupBidding(mount, id, current, rerender) {
  mount.querySelector("#go-login-btn")?.addEventListener("click", () => {
    navigate(`/login?returnTo=${encodeURIComponent(`/listing/${id}`)}`);
  });

  const bidForm = mount.querySelector("#bid-form");
  if (!bidForm) return;
  const amountInput = bidForm.querySelector("#bid-amount");

  bidForm.addEventListener("click", (event) => {
    const quick = event.target.closest("[data-quick-bid]");
    if (quick) amountInput.value = quick.dataset.quickBid;
  });

  bidForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideFeedback();

    const amount = Number(amountInput.value.trim());
    if (!Number.isFinite(amount) || amount <= current) {
      showError(`Bid must be higher than ${current} credits.`);
      return;
    }

    try {
      await apiPost(`/listings/${id}/bids`, { amount });
      await maybeRefreshCredit();
      showToast("Bid placed successfully!");
      await rerender();
    } catch (error) {
      console.error(error);
      showError(error?.message || "Failed to place bid.");
    }
  });
}

// setupGallery
/**
 * Swaps the main image when a thumbnail is clicked and marks the active thumbnail.
 * @param {HTMLElement} mount - Element the listing page is rendered in.
 * @param {Array<{ url: string, alt: string }>} mediaItems - Listing images.
 * @param {string} title - Listing title, used as alt text fallback.
 * @returns {void}
 */
function setupGallery(mount, mediaItems, title) {
  const mainImg = mount.querySelector("#main-listing-image");
  const thumbButtons = mount.querySelectorAll("[data-media-index]");

  thumbButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = mediaItems[Number(btn.dataset.mediaIndex || "0")];
      if (mainImg && item) {
        mainImg.src = item.url;
        mainImg.alt = item.alt || title;
      }

      thumbButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("border-brand-accent", active);
        b.classList.toggle("opacity-100", active);
        b.classList.toggle("border-brand-border", !active);
        b.classList.toggle("opacity-80", !active);
      });
    });
  });
}
