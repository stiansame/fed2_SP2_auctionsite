// Profile page: the "Edit profile visuals" modal (avatar and banner).
import { apiPut } from "../../api.js";
import { hideFeedback, showError } from "../../components/feedback.js";
import { showToast } from "../../components/toast.js";
import { modalHTML, setupModal } from "../../components/modal.js";
import { setupMediaList } from "../../components/media-list.js";
import { escapeAttr } from "../../utils/format.js";
import { isValidUrl } from "./model.js";

// editProfileModalHTML
/**
 * Renders the edit-profile modal, with the current banner URL filled in.
 * @param {string} bannerUrl - Current banner URL.
 * @returns {string} HTML string.
 */
export function editProfileModalHTML(bannerUrl) {
  return modalHTML({
    id: "edit-profile-modal",
    closeId: "edit-modal-close",
    title: "Edit profile visuals",
    intro: "Update your avatar and banner images using direct image URLs.",
    body: `
      <form id="edit-profile-form" class="flex flex-col gap-4">
        <div>
          <label class="text-sm font-medium text-brand-ink" for="modal-avatar-input">Avatar URL</label>
          <div class="flex gap-2">
            <input id="modal-avatar-input" type="url" placeholder="https://example.com/avatar.jpg" class="flex-1 form-control" />
            <button type="button" id="modal-avatar-add-btn" class="btn-secondary shrink-0">Add</button>
          </div>

          <div id="modal-avatar-list" class="mt-2 flex flex-col gap-2"></div>

          <small class="text-xs text-brand-muted">Recommended: square image, will be shown as a circle.</small>
        </div>
        <div>
          <label class="text-sm font-medium text-brand-ink" for="modal-banner-url">Banner URL</label>
          <input class="form-control" id="modal-banner-url" type="url" placeholder="https://example.com/banner.jpg" value="${escapeAttr(bannerUrl)}" />
          <small class="text-xs text-brand-muted">Recommended: wide image, will be cropped to 16:9.</small>
        </div>

        <div class="mt-2 flex justify-end gap-2">
          <button type="button" id="edit-modal-cancel" class="btn-secondary">Cancel</button>
          <button type="submit" class="btn-primary">Save changes</button>
        </div>
      </form>
    `,
  });
}

// setupEditProfile
/**
 * Wires the edit-profile modal: open/close, the avatar list and saving.
 * @param {HTMLElement} mount - Element the profile page is rendered in.
 * @param {string} name - Profile name.
 * @param {Object} profile - Profile from the API (for the current avatar and alt texts).
 * @param {() => Promise<void>} rerender - Reloads the profile page after a save.
 * @returns {void}
 */
export function setupEditProfile(mount, name, profile, rerender) {
  const modal = mount.querySelector("#edit-profile-modal");
  const form = mount.querySelector("#edit-profile-form");
  if (!modal || !form) return;

  const avatarUrl = profile?.avatar?.url || "";
  const avatarMedia = setupMediaList({
    listElement: modal.querySelector("#modal-avatar-list"),
    inputElement: modal.querySelector("#modal-avatar-input"),
    addButtonElement: modal.querySelector("#modal-avatar-add-btn"),
    initialItems: avatarUrl ? [avatarUrl] : [],
  });

  const modalApi = setupModal({
    modal,
    openButton: mount.querySelector("#edit-profile-btn"),
    closeButtons: [
      mount.querySelector("#edit-modal-close"),
      mount.querySelector("#edit-modal-cancel"),
    ],
  });

  form.onsubmit = async (e) => {
    e.preventDefault();
    hideFeedback();

    const newAvatar =
      avatarMedia
        .getItems()
        .map((v) => String(v || "").trim())
        .filter(Boolean)[0] || "";
    const newBanner = modal.querySelector("#modal-banner-url").value.trim();

    if (!newAvatar && !newBanner) {
      showError("Please enter at least one URL to update.");
      return;
    }
    if (newAvatar && !isValidUrl(newAvatar)) {
      showError("Avatar URL must start with http or https.");
      return;
    }
    if (newBanner && !isValidUrl(newBanner)) {
      showError("Banner URL must start with http or https.");
      return;
    }

    const payload = {};
    if (newAvatar)
      payload.avatar = { url: newAvatar, alt: profile?.avatar?.alt || "" };
    if (newBanner)
      payload.banner = { url: newBanner, alt: profile?.banner?.alt || "" };

    try {
      await apiPut(`/profiles/${name}`, payload);
      modalApi.close();
      showToast("Profile updated successfully!");
      await rerender();
    } catch (err) {
      console.error(err);
      showError(err?.message || "Failed to update profile visuals.");
    }
  };
}
