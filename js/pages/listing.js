import { apiGet, apiPost, apiPut, apiDelete } from "../api.js";
import { getAuth, maybeRefreshCredit } from "../state.js";
import { navigate } from "../router.js";
import {
  showFeedback,
  hideFeedback,
  formatTimeLeft,
  isEnded,
  highestBidAmount,
  escapeHtml,
  escapeAttr,
  timeAgo,
  showToast,
  setPageTitle,
  setupModal,
  setupMediaList,
  timeLeftUrgency,
  auctionProgress,
  formatEndDate,
  URGENCY_STYLES,
} from "../ui.js";

// listingPage
/**
 * Renders a single listing page, including bids, media, and actions.
 * @async
 * @param {{ params?: { id?: string }, mountEl?: HTMLElement }} param0 - Router view options and route params.
 * @returns {Promise<void>}
 */
export async function listingPage({ params, mountEl }) {
  hideFeedback();

  const mount = mountEl || document.getElementById("app-view");
  if (!mount) return;

  const id = params?.id;
  if (!id) {
    showFeedback("Missing listing id.");
    navigate("/");
    return;
  }

  // Simple loading state
  mount.innerHTML = `
    <section class="card card-pad">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">Listing</h1>
          <p class="text-sm text-brand-muted leading-relaxed">Loading…</p>
        </div>
        <a href="#/" class="btn-secondary hover:no-underline hover:font-semibold">← Listings</a>
      </div>
    </section>
  `;

  try {
    const res = await apiGet(`/listings/${id}`, {
      query: { _bids: true, _seller: true },
    });

    const listing = res?.data ?? res;

    if (!listing) {
      showFeedback("Listing not found.");
      mount.innerHTML = `
        <section class="card card-pad">
          <div class="flex items-start justify-between mb-4">
            <h1 class="text-3xl font-semibold tracking-tight">Not found</h1>
            <a href="#/" class="btn-secondary hover:no-underline hover:font-semibold">← Listings</a>
          </div>
          <p class="text-sm text-brand-muted leading-relaxed">This listing does not exist.</p>
        </section>
      `;
      return;
    }

    const title = listing?.title ?? "Untitled";
    const description = listing?.description ?? "";
    const endsAt = listing?.endsAt ?? null;
    const ended = isEnded(endsAt);

    const sellerName =
      listing?.seller?.name ?? listing?.seller?.email ?? "Unknown seller";

    const sellerAvatarUrl = listing?.seller?.avatar?.url || null;

    const sellerProfileHref = sellerName
      ? `#/profile/${encodeURIComponent(sellerName)}`
      : null;

    const bids = Array.isArray(listing?.bids) ? listing.bids : [];
    const current = highestBidAmount(listing);

    const media = listing?.media;
    const mediaItems = Array.isArray(media)
      ? media
          .map((m) => (typeof m === "string" ? { url: m, alt: "" } : (m ?? {})))
          .filter((m) => m.url)
      : [];

    const { isLoggedIn, user } = getAuth();
    const isSeller =
      !!isLoggedIn && !!user?.name && listing?.seller?.name === user.name;

    const endsAtLocal = toLocalDateTimeValue(endsAt);

    const bidCount = listing?._count?.bids ?? bids.length;
    const minBid = current + 1;
    const urgency = ended ? "ended" : timeLeftUrgency(endsAt);
    const style = URGENCY_STYLES[urgency];
    const progress = ended ? 100 : auctionProgress(listing?.created, endsAt);
    const timelineText = ended
      ? `Ended ${formatEndDate(endsAt)}`
      : `Ends in ${formatTimeLeft(endsAt)} · ${formatEndDate(endsAt)}`;

    setPageTitle(`ITEM | ${title}`);

    mount.innerHTML = `
      <article>
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <a href="#/" class="btn-secondary hover:no-underline hover:font-semibold">← Listings</a>
          ${
            isSeller
              ? `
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
        `
              : ""
          }
        </div>

        <!-- Mobile: one column in reading order. Desktop: gallery + description left, info + bids right. -->
        <div class="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
          <!-- GALLERY -->
          <div class="lg:col-start-1 lg:row-start-1">
            ${
              mediaItems.length
                ? `
              <img
                id="main-listing-image"
                src="${escapeAttr(mediaItems[0].url)}"
                alt="${escapeAttr(mediaItems[0].alt || title)}"
                class="-mx-4 block aspect-square w-[calc(100%+2rem)] max-w-none bg-slate-100 object-cover sm:mx-0 sm:w-full sm:rounded-xl"
              />
              ${
                mediaItems.length > 1
                  ? `
              <div class="mt-3 flex gap-2 overflow-x-auto">
                ${mediaItems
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
                  <img
                    src="${escapeAttr(m.url)}"
                    alt=""
                    class="h-full w-full object-cover"
                    loading="lazy"
                  />
                </button>
              `,
                  )
                  .join("")}
              </div>
            `
                  : ""
              }
            `
                : `
              <div class="-mx-4 flex aspect-square items-center justify-center bg-slate-100 text-sm text-brand-muted sm:mx-0 sm:rounded-xl">
                No images provided.
              </div>
            `
            }
          </div>

          <!-- INFO + BIDS (a plain wrapper on mobile so the description can sit between them) -->
          <div class="contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-6">
            <div class="flex flex-col gap-3">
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

              <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">${escapeHtml(title)}</h1>

              <p class="flex items-center gap-2 text-sm text-brand-muted">
                Sold by
                ${
                  sellerProfileHref
                    ? `<a href="${sellerProfileHref}" class="inline-flex items-center gap-2 font-medium text-brand-ink hover:underline">`
                    : `<span class="inline-flex items-center gap-2 font-medium text-brand-ink">`
                }
                  ${
                    sellerAvatarUrl
                      ? `<img src="${escapeAttr(sellerAvatarUrl)}" alt="" class="h-6 w-6 rounded-full object-cover" loading="lazy" />`
                      : `<span class="h-6 w-6 rounded-full bg-slate-200" aria-hidden="true"></span>`
                  }
                  ${escapeHtml(sellerName)}
                ${sellerProfileHref ? "</a>" : "</span>"}
              </p>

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
                ${
                  ended
                    ? `<p class="mt-3 text-sm text-brand-muted">This auction has ended.</p>`
                    : !isLoggedIn
                      ? `<button id="go-login-btn" type="button" class="btn-primary mt-4 w-full">Log in to bid</button>`
                      : isSeller
                        ? `<p class="mt-3 text-sm text-brand-muted">You can’t bid on your own listing.</p>`
                        : `
                  <form id="bid-form" class="mt-4 flex flex-col gap-3">
                    <div class="grid grid-cols-3 gap-2">
                      ${[minBid, current + 5, current + 10]
                        .map(
                          (amount) => `
                        <button type="button" class="btn-secondary" data-quick-bid="${amount}" aria-label="Bid ${amount} credits">${amount}</button>
                      `,
                        )
                        .join("")}
                    </div>
                    <div class="flex gap-2">
                      <label class="sr-only" for="bid-amount">Bid amount</label>
                      <input class="form-control w-24"
                        id="bid-amount"
                        type="number"
                        min="${minBid}"
                        step="1"
                        value="${minBid}"
                      />
                      <button class="btn-primary flex-1" type="submit">Place bid</button>
                    </div>
                    <p class="text-xs text-brand-muted">
                      ${typeof user?.credit === "number" ? `You have ${user.credit} credits. ` : ""}Bids can’t be withdrawn.
                    </p>
                  </form>
                `
                }
              </section>
            </div>

            <section class="order-last">
              <h2 class="text-xl font-semibold tracking-tight">Bid history</h2>
              ${renderBids(bids)}
            </section>
          </div>

          <!-- DESCRIPTION -->
          <section class="lg:col-start-1 lg:row-start-2">
            <h2 class="text-xl font-semibold tracking-tight">Description</h2>
            <p class="mt-1 text-sm text-brand-muted">${
              description ? escapeHtml(description) : "No description provided."
            }</p>
          </section>
        </div>
      </article>

      ${
        isSeller
          ? `
        <!-- Edit listing modal -->
        <div
          id="edit-listing-modal"
          class="fixed inset-0 z-50 hidden bg-black/40 flex items-center justify-center"
          aria-modal="true"
          role="dialog"
        >
          <div class="card card-pad w-full max-w-2xl mx-4 relative">
            <button
              id="edit-listing-close"
              type="button"
              class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-white text-sm hover:bg-slate-50"
            >
              ✕
              <span class="sr-only">Close</span>
            </button>

            <h2 class="text-2xl font-semibold tracking-tight">Edit listing</h2>
            <p class="text-sm text-brand-muted mb-4">
              Update the title, description, deadline, and media URLs for this listing.
            </p>

            <form id="edit-listing-form" class="mt-2 flex flex-col gap-4">
              <div>
                <label class="text-sm font-medium text-brand-ink" for="edit-title">Title</label>
                <input class="form-control"
                  id="edit-title"
                  type="text"
                  required
                  value="${escapeAttr(title)}"
                />
              </div>

              <div>
                <label class="text-sm font-medium text-brand-ink" for="edit-description">Description</label>
                <textarea class="form-control"
                  id="edit-description"
                  rows="4"
                >${escapeHtml(description)}</textarea>
              </div>

                <div class="flex flex-col gap-1">
                  <label class="text-sm font-medium text-brand-ink" for="edit-ends-at">Deadline</label>
                  <div class="w-1/2 max-w-full rounded">
                  <input class="form-control"
                    id="edit-ends-at"
                    type="datetime-local"
                    value="${escapeAttr(endsAtLocal)}"
                    disabled
                  />
                  </div>
                  <small class="text-xs text-brand-muted">This deadline can't be changed after the listing is created.</small>
                </div>


              <div class="card card-pad">
                <h3 class="text-base font-semibold">Media URLs</h3>
                <p class="text-sm text-brand-muted">Add, remove, or re-order image URLs.</p>

                <div id="edit-media-list" class="mt-3 flex flex-col gap-2"></div>

                <div class="mt-3 flex gap-2">
                  <input
                    id="edit-media-url"
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    class="flex-1 form-control"
                  />
                  <button
                    id="edit-add-media-btn"
                    type="button"
                    class="btn-secondary"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  id="edit-listing-cancel"
                  class="btn-secondary"
                >
                  Cancel
                </button>
                <button class="btn-primary" type="submit">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      `
          : ""
      }
    `;

    // Go to login when not logged in
    const goLoginBtn = mount.querySelector("#go-login-btn");
    if (goLoginBtn) {
      goLoginBtn.addEventListener("click", () => {
        navigate(`/login?returnTo=${encodeURIComponent(`/listing/${id}`)}`);
      });
    }

    // Bid form handling
    const bidForm = mount.querySelector("#bid-form");
    if (bidForm) {
      bidForm.addEventListener("click", (event) => {
        const quick = event.target.closest("[data-quick-bid]");
        if (!quick) return;
        bidForm.querySelector("#bid-amount").value = quick.dataset.quickBid;
      });

      bidForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        hideFeedback();

        const amountInput = bidForm.querySelector("#bid-amount");
        const rawValue = amountInput?.value?.trim();
        const amount = Number(rawValue);

        if (!Number.isFinite(amount) || amount <= current) {
          const msg = `Bid must be higher than ${current} credits.`;
          showFeedback(msg);
          showToast(msg, "error");
          return;
        }

        try {
          await apiPost(`/listings/${id}/bids`, { amount });

          await maybeRefreshCredit();

          // ✅ Toast success
          showToast("Bid placed successfully!");

          await listingPage({ params, mountEl: mount });
        } catch (error) {
          console.error(error);
          const msg = error?.message || "Failed to place bid.";
          showFeedback(msg);
          showToast(msg, "error");
        }
      });
    }

    // Image carousel behavior
    if (mediaItems.length > 0) {
      const mainImg = mount.querySelector("#main-listing-image");
      const thumbButtons = mount.querySelectorAll("[data-media-index]");

      thumbButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-media-index") || "0");
          const item = mediaItems[idx];

          if (mainImg && item) {
            mainImg.src = item.url;
            mainImg.alt = item.alt || title;
          }

          thumbButtons.forEach((b) => {
            b.classList.remove("border-brand-accent", "opacity-100");
            b.classList.add("border-brand-border", "opacity-80");
          });
          btn.classList.remove("border-brand-border", "opacity-80");
          btn.classList.add("border-brand-accent", "opacity-100");
        });
      });
    }

    // Edit / delete listing (seller only)
    if (isSeller) {
      const editBtn = mount.querySelector("#edit-listing-btn");
      const deleteBtn = mount.querySelector("#delete-listing-btn");
      const modal = mount.querySelector("#edit-listing-modal");
      const modalForm = mount.querySelector("#edit-listing-form");

      const editMediaListEl = modal?.querySelector("#edit-media-list");
      const editMediaUrlEl = modal?.querySelector("#edit-media-url");
      const editAddMediaBtn = modal?.querySelector("#edit-add-media-btn");

      // Use setupMediaList to manage media URLs in the edit modal
      const mediaManager = setupMediaList({
        listElement: editMediaListEl,
        initialItems: mediaItems.map((m) => m.url),
      });

      const modalApi = setupModal({
        modal,
        openButton: editBtn,
        closeButtons: [
          mount.querySelector("#edit-listing-close"),
          mount.querySelector("#edit-listing-cancel"),
        ],
      });

      // Delete listing
      if (deleteBtn) {
        deleteBtn.addEventListener("click", async () => {
          const ok = window.confirm(
            "Are you sure you want to delete this listing? This cannot be undone.",
          );
          if (!ok) return;

          try {
            await apiDelete(`/listings/${id}`);
            showToast("Listing deleted successfully!");
            navigate("/profile");
          } catch (err) {
            console.error(err);
            const msg = err?.message || "Failed to delete listing.";
            showFeedback(msg);
            showToast(msg, "error");
          }
        });
      }

      // Add media URL button (using mediaManager)
      if (editAddMediaBtn && editMediaUrlEl) {
        editAddMediaBtn.addEventListener("click", () => {
          hideFeedback();
          const url = editMediaUrlEl.value.trim();
          if (!url) return;
          mediaManager.add(url);
          editMediaUrlEl.value = "";
        });
      }

      // Edit form submit – PUT listing + close modal via helper
      if (modalForm) {
        modalForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          hideFeedback();

          const newTitle =
            modalForm.querySelector("#edit-title")?.value.trim() || "";
          const newDescription =
            modalForm.querySelector("#edit-description")?.value.trim() || "";
          const endsAtInput =
            modalForm.querySelector("#edit-ends-at")?.value || "";

          const endsAtDate = new Date(endsAtInput);
          if (
            !Number.isFinite(endsAtDate.getTime()) ||
            endsAtDate.getTime() <= Date.now()
          ) {
            const msg = "Deadline must be a valid future date/time.";
            showFeedback(msg);
            showToast(msg, "error");
            return;
          }

          const currentMediaUrls = mediaManager.getItems();

          const payload = {
            title: newTitle,
            description: newDescription,
            endsAt: endsAtDate.toISOString(),
            media: currentMediaUrls.map((url) => ({ url })),
          };

          try {
            await apiPut(`/listings/${id}`, payload);
            modalApi.close();
            showToast("Listing updated successfully!");
            await listingPage({ params, mountEl: mount });
          } catch (err) {
            console.error(err);
            const msg = err?.message || "Failed to update listing.";
            showFeedback(msg);
            showToast(msg, "error");
          }
        });
      }
    }
  } catch (err) {
    console.error(err);
    showFeedback(err?.message || "Failed to load listing.");
    mount.innerHTML = `
      <section class="card card-pad">
        <h1 class="text-3xl font-semibold tracking-tight">Could not load listing</h1>
        <p class="text-sm text-brand-muted leading-relaxed">${escapeHtml(err?.message || "Unknown error")}</p>
        <a href="#/" class="btn-secondary mt-3 inline-flex hover:no-underline hover:font-semibold">
          Back to home
        </a>
      </section>
    `;
  }
}
// toLocalDateTimeValue
/**
 * Converts an ISO date string into a local datetime-local input value.
 * @param {string | null} iso - ISO 8601 datetime string.
 * @returns {string} Local datetime string in "YYYY-MM-DDTHH:mm" format, or empty string.
 */
function toLocalDateTimeValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// renderBids
/**
 * Renders a table of bids for a listing as an HTML string.
 * @param {Array<Object>} [bids=[]] - Bids array from the API.
 * @returns {string} HTML string representing the bids table or an empty state.
 */
function renderBids(bids = []) {
  // Avatars use alt="" because the bidder's name is shown right next to them.
  if (!Array.isArray(bids) || bids.length === 0) {
    return `<p class="text-sm text-brand-muted">No bids yet.</p>`;
  }

  const sorted = [...bids].sort(
    (a, b) => Number(b.amount || 0) - Number(a.amount || 0),
  );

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
        <tbody>
          ${sorted
            .map(
              (b) => `
              <tr class="border-t border-brand-border">
                <td class="p-3">
                  ${
                    b?.bidder?.name
                      ? `
                      <a
                        href="#/profile/${encodeURIComponent(b.bidder.name)}"
                        class="group flex items-center gap-2 hover:no-underline text-brand-accent"
                      >
                        ${
                          b?.bidder?.avatar?.url
                            ? `
                            <img
                              src="${b.bidder.avatar.url}"
                              alt=""
                              class="h-8 w-8 rounded-full object-cover border border-brand-border transition-colors group-hover:border-brand-accent"
                              loading="lazy"
                            />
                          `
                            : `
                            <div class="h-8 w-8 rounded-full bg-slate-200 border border-brand-border transition-colors group-hover:border-brand-accent"></div>
                          `
                        }
                        <span class="group-hover:font-semibold">${escapeHtml(b.bidder.name)}</span>
                      </a>
                    `
                      : `
                      <div class="flex items-center gap-2">
                        ${
                          b?.bidder?.avatar?.url
                            ? `
                            <img
                              src="${b.bidder.avatar.url}"
                              alt=""
                              class="h-8 w-8 rounded-full object-cover"
                              loading="lazy"
                            />
                          `
                            : `
                            <div class="h-8 w-8 rounded-full bg-slate-200"></div>
                          `
                        }
                        <span>${escapeHtml(b?.bidder?.name ?? "—")}</span>
                      </div>
                    `
                  }
                </td>

                <td class="p-3 font-semibold">
                  ${Number(b.amount || 0)} credits
                </td>
                <td class="p-3 text-brand-muted">
                  ${escapeHtml(b?.created ? timeAgo(b.created) : "")}
                </td>
              </tr>
            `,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}
