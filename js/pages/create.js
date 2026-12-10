import { apiPost } from "../api.js";
import { navigate } from "../router.js";
import {
  showFeedback,
  hideFeedback,
  showToast,
  setPageTitle,
  setupMediaList,
} from "../ui.js";

// createListingPage
/**
 * Renders the create listing page and handles listing creation.
 * @async
 * @param {{ mountEl?: HTMLElement }} param0 - Router view options with optional mount element.
 * @returns {Promise<void>}
 */
export async function createListingPage({ mountEl }) {
  hideFeedback();

  setPageTitle("Create Listing");

  const mount = mountEl || document.getElementById("app-view");
  if (!mount) return;

  mount.innerHTML = `
  <section class="card card-pad max-w-2xl mx-auto">
    <div class="flex items-start justify-between gap-4">
      <h1 class="text-3xl font-semibold tracking-tight">Create listing</h1>
      <a
        class="btn-secondary hover:no-underline hover:font-semibold"
        href="#/">← Back</a>
    </div>
    <div class="mt-1">
      <p class="text-sm text-brand-muted leading-relaxed">
        Create an auction with a title, description, media URLs, and a deadline.
      </p>
    </div>

      <form id="create-form" class="mt-4 flex flex-col gap-4 min-w-0">

        <div>
          <label class="text-sm font-medium text-brand-ink" for="title">Title</label>
          <input class="form-control" id="title" type="text" required placeholder="Vintage camera" />
        </div>

        <div>
          <label class="text-sm font-medium text-brand-ink" for="description">Description</label>
          <textarea class="form-control" id="description" rows="4" placeholder="Condition, pickup, etc."></textarea>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-brand-ink" for="ends-at">Deadline</label>

          <div class="w-1/2 max-w-full rounded">
            <input
              id="ends-at"
              type="datetime-local"
              required
              class="block min-w-[260px] w-full form-control"
            />
          </div>

          <small class="text-xs text-brand-muted">Must be in the future.</small>
        </div>





        <div class="card card-pad">
          <h2 class="text-2xl font-semibold tracking-tight">Media URLs</h2>
          <p class="text-sm text-brand-muted leading-relaxed">Add one or more image URLs (optional).</p>

          <div id="media-list" class="mt-3 flex flex-col gap-2"></div>

          <div class="mt-3 flex gap-2">
            <input class="form-control" id="media-url" type="url" placeholder="https://example.com/image.jpg" />
            <button id="add-media-btn" type="button" class="btn-secondary">Add</button>
          </div>
        </div>

        <div class="flex gap-2">
          <button class="btn-primary hover:no-underline hover:font-semibold" type="submit">Create</button>
          <a class="btn-secondary hover:no-underline hover:font-semibold" href="#/">Cancel</a>
        </div>
      </form>
    </section>
  `;

  const mediaListEl = mount.querySelector("#media-list");
  const mediaUrlEl = mount.querySelector("#media-url");
  const addMediaBtn = mount.querySelector("#add-media-btn");

  const mediaManager = setupMediaList({
    listElement: mediaListEl,
    inputElement: mediaUrlEl,
    addButtonElement: addMediaBtn,
  });

  const form = mount.querySelector("#create-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    hideFeedback();

    const title = mount.querySelector("#title").value.trim();
    const description = mount.querySelector("#description").value.trim();
    const endsAtInput = mount.querySelector("#ends-at").value;

    const endsAt = new Date(endsAtInput);
    if (!Number.isFinite(endsAt.getTime()) || endsAt.getTime() <= Date.now()) {
      const msg = "Deadline must be a valid future date/time.";
      showFeedback(msg);
      showToast(msg, "error");
      return;
    }

    try {
      const payload = {
        title,
        description,
        endsAt: endsAt.toISOString(),
        media: mediaManager.getItems().map((url) => ({ url })),
      };

      const created = await apiPost("/listings", payload);
      const id = created?.id;

      // ✅ toast on success
      showToast("Listing created successfully!");

      navigate(id ? `/listing/${id}` : "/");
    } catch (err) {
      console.error(err);
      const msg = err?.message || "Failed to create listing.";
      showFeedback(msg);
      showToast(msg, "error"); // ✅ toast on error
    }
  };
}
