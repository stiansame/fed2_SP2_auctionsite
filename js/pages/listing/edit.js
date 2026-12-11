// Listing page: the seller's edit modal and the edit/delete actions.
import { apiPut, apiDelete } from "../../api.js";
import { navigate } from "../../router.js";
import { hideFeedback, showError } from "../../components/feedback.js";
import { showToast } from "../../components/toast.js";
import { modalHTML, setupModal } from "../../components/modal.js";
import { setupMediaList } from "../../components/media-list.js";
import {
  escapeHtml,
  escapeAttr,
  toLocalDateTimeValue,
} from "../../utils/format.js";

// editListingModalHTML
/**
 * Renders the edit-listing modal, pre-filled with the listing's values.
 * @param {{ title: string, description: string, endsAt: string | null }} view - Listing view model.
 * @returns {string} HTML string.
 */
export function editListingModalHTML({ title, description, endsAt }) {
  return modalHTML({
    id: "edit-listing-modal",
    closeId: "edit-listing-close",
    maxWidth: "max-w-2xl",
    title: "Edit listing",
    intro:
      "Update the title, description, deadline, and media URLs for this listing.",
    body: `
      <form id="edit-listing-form" class="mt-2 flex flex-col gap-4">
        <div>
          <label class="text-sm font-medium text-brand-ink" for="edit-title">Title</label>
          <input class="form-control" id="edit-title" type="text" required value="${escapeAttr(title)}" />
        </div>

        <div>
          <label class="text-sm font-medium text-brand-ink" for="edit-description">Description</label>
          <textarea class="form-control" id="edit-description" rows="4">${escapeHtml(description)}</textarea>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-brand-ink" for="edit-ends-at">Deadline</label>
          <div class="w-1/2 max-w-full rounded">
            <input class="form-control" id="edit-ends-at" type="datetime-local" value="${escapeAttr(toLocalDateTimeValue(endsAt))}" disabled />
          </div>
          <small class="text-xs text-brand-muted">This deadline can't be changed after the listing is created.</small>
        </div>

        <div class="card card-pad">
          <h3 class="text-base font-semibold">Media URLs</h3>
          <p class="text-sm text-brand-muted">Add, remove, or re-order image URLs.</p>

          <div id="edit-media-list" class="mt-3 flex flex-col gap-2"></div>

          <div class="mt-3 flex gap-2">
            <input id="edit-media-url" type="url" placeholder="https://example.com/image.jpg" class="flex-1 form-control" />
            <button id="edit-add-media-btn" type="button" class="btn-secondary">Add</button>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" id="edit-listing-cancel" class="btn-secondary">Cancel</button>
          <button class="btn-primary" type="submit">Save changes</button>
        </div>
      </form>
    `,
  });
}

// setupSellerActions
/**
 * Wires the seller's delete button and the edit modal.
 * @param {HTMLElement} mount - Element the listing page is rendered in.
 * @param {string} id - Listing id.
 * @param {Array<{ url: string }>} mediaItems - Current listing images.
 * @param {() => Promise<void>} rerender - Reloads the listing page after a save.
 * @returns {void}
 */
export function setupSellerActions(mount, id, mediaItems, rerender) {
  const modal = mount.querySelector("#edit-listing-modal");
  const form = mount.querySelector("#edit-listing-form");

  const mediaManager = setupMediaList({
    listElement: modal?.querySelector("#edit-media-list"),
    inputElement: modal?.querySelector("#edit-media-url"),
    addButtonElement: modal?.querySelector("#edit-add-media-btn"),
    initialItems: mediaItems.map((m) => m.url),
  });

  const modalApi = setupModal({
    modal,
    openButton: mount.querySelector("#edit-listing-btn"),
    closeButtons: [
      mount.querySelector("#edit-listing-close"),
      mount.querySelector("#edit-listing-cancel"),
    ],
  });

  mount
    .querySelector("#delete-listing-btn")
    ?.addEventListener("click", async () => {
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
        showError(err?.message || "Failed to delete listing.");
      }
    });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideFeedback();

    const endsAtDate = new Date(
      form.querySelector("#edit-ends-at")?.value || "",
    );
    if (
      !Number.isFinite(endsAtDate.getTime()) ||
      endsAtDate.getTime() <= Date.now()
    ) {
      showError("Deadline must be a valid future date/time.");
      return;
    }

    const payload = {
      title: form.querySelector("#edit-title")?.value.trim() || "",
      description: form.querySelector("#edit-description")?.value.trim() || "",
      endsAt: endsAtDate.toISOString(),
      media: mediaManager.getItems().map((url) => ({ url })),
    };

    try {
      await apiPut(`/listings/${id}`, payload);
      modalApi.close();
      showToast("Listing updated successfully!");
      await rerender();
    } catch (err) {
      console.error(err);
      showError(err?.message || "Failed to update listing.");
    }
  });
}
