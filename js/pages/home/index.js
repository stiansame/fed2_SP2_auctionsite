// Home page: search, filters, pagination and the listing grid in index.html.
import { apiGet } from "../../api.js";
import { hideFeedback, showFeedback } from "../../components/feedback.js";
import { setPageTitle } from "../../layout.js";
import { listingCardHTML } from "../../components/listingCard.js";
import { PAGE_SIZE, buildListingsRequest, filterListings } from "./model.js";

let scrollHandlerAttached = false;

// getHomeElements
/**
 * Looks up the home page's elements in index.html.
 * @returns {Object<string, HTMLElement | null>} Home page elements by name.
 */
function getHomeElements() {
  const byId = (id) => document.getElementById(id);
  return {
    grid: byId("listings-grid"),
    loading: byId("listings-loading"),
    empty: byId("listings-empty"),
    form: byId("search-form"),
    searchInput: byId("search-input"),
    sortSelect: byId("sort-select"),
    statusSelect: byId("status-select"),
    clearBtn: byId("clear-search-btn"),
    loadMoreBtn: byId("load-more-btn"),
    backToTopBtn: byId("back-to-top-btn"),
    filterPills: byId("filter-pills"),
  };
}

// homePage
/**
 * Initializes the home page: search, filters, pagination, and listing grid.
 * @returns {Promise<void>}
 */
export async function homePage() {
  hideFeedback();
  setPageTitle("Home & Listings");

  const els = getHomeElements();
  if (!els.grid || !els.form) return;

  let page = 1;
  let hasMore = false;

  const readState = () => ({
    q: (els.searchInput?.value || "").trim(),
    sort: els.sortSelect?.value || "created_desc",
    status: els.statusSelect?.value || "active",
    page,
  });

  // loadListings
  /**
   * Loads one page of listings and updates the grid and controls.
   * @param {{ reset?: boolean }} [options={}] - True to start again from page 1 with an empty grid.
   * @returns {Promise<void>}
   */
  async function loadListings({ reset = false } = {}) {
    hideFeedback();
    if (reset) page = 1;
    const state = readState();
    syncFilterPills(els, state);

    if (reset) {
      els.grid.innerHTML = "";
      setViewState(els, "loading");
    } else if (els.loadMoreBtn) {
      els.loadMoreBtn.disabled = true;
      els.loadMoreBtn.textContent = "Loading…";
    }

    try {
      const { path, query } = buildListingsRequest(state);
      const res = await apiGet(path, { query });
      const listRaw = Array.isArray(res) ? res : (res?.data ?? []);
      const list = filterListings(listRaw, state);

      const isEmpty = reset && list.length === 0;
      // "Has more" is based on the raw server page size
      hasMore = !isEmpty && listRaw.length === PAGE_SIZE;
      setLoadMore(els.loadMoreBtn, hasMore);

      if (isEmpty) {
        els.grid.innerHTML = "";
        setViewState(els, "empty");
        return;
      }

      const cardsHtml = list.map(listingCardHTML).join("");
      els.grid.innerHTML = reset ? cardsHtml : els.grid.innerHTML + cardsHtml;
      setViewState(els, "results");
    } catch (err) {
      console.error(err);
      hasMore = false;
      setLoadMore(els.loadMoreBtn, false);
      setViewState(els, "empty");
      showFeedback(err?.message || "Something went wrong.");
    }
  }

  const reload = () => loadListings({ reset: true });

  els.form.onsubmit = async (e) => {
    e.preventDefault();
    await reload();
  };

  if (els.clearBtn) {
    els.clearBtn.onclick = async () => {
      if (els.searchInput) els.searchInput.value = "";
      if (els.sortSelect) els.sortSelect.value = "created_desc";
      if (els.statusSelect) els.statusSelect.value = "active"; // default: Active only
      await reload();
    };
  }

  // on* properties (not addEventListener): the elements live in index.html and
  // homePage runs on every visit, so listeners must replace, not pile up.
  if (els.statusSelect) els.statusSelect.onchange = reload;
  if (els.sortSelect) els.sortSelect.onchange = reload;

  // Reload when the search goes from text to empty (backspace or the built-in X)
  if (els.searchInput) {
    let lastValue = els.searchInput.value.trim();
    els.searchInput.oninput = async () => {
      const value = els.searchInput.value.trim();
      const cleared = lastValue && !value;
      lastValue = value;
      if (cleared) await reload();
    };
  }

  // Mobile filter pills drive the same selects, so loading logic stays in one place
  if (els.filterPills && els.statusSelect && els.sortSelect) {
    els.filterPills.onclick = (e) => {
      const pill = e.target.closest(".filter-pill");
      if (!pill) return;
      els.statusSelect.value = pill.dataset.status;
      if (pill.dataset.sort) els.sortSelect.value = pill.dataset.sort;
      els.statusSelect.dispatchEvent(new Event("change"));
    };
  }

  if (els.loadMoreBtn) {
    els.loadMoreBtn.onclick = async () => {
      if (!hasMore) return;
      page += 1;
      await loadListings();
    };
  }

  setupBackToTop(els.backToTopBtn);
  await reload();
}

// setViewState
/**
 * Shows the loading skeleton, the results grid or the empty state.
 * @param {{ loading: HTMLElement | null, grid: HTMLElement | null, empty: HTMLElement | null }} els - Home page elements.
 * @param {"loading" | "results" | "empty"} state - What to show.
 * @returns {void}
 */
function setViewState({ loading, grid, empty }, state) {
  loading?.classList.toggle("hidden", state !== "loading");
  grid?.classList.toggle("hidden", state !== "results");
  empty?.classList.toggle("hidden", state !== "empty");
}

// setLoadMore
/**
 * Resets the "Load more" button and shows it only when there are more pages.
 * @param {HTMLButtonElement | null} btn - The "Load more" button.
 * @param {boolean} visible - True when there are more pages.
 * @returns {void}
 */
function setLoadMore(btn, visible) {
  if (!btn) return;
  btn.classList.toggle("hidden", !visible);
  btn.disabled = false;
  btn.textContent = "Load more";
}

// syncFilterPills
/**
 * Marks the pill that matches the current sort and status as pressed.
 * @param {{ filterPills: HTMLElement | null }} els - Home page elements.
 * @param {{ sort: string, status: string }} state - Current home page state.
 * @returns {void}
 */
function syncFilterPills({ filterPills }, { sort, status }) {
  filterPills?.querySelectorAll(".filter-pill").forEach((pill) => {
    const active =
      pill.dataset.status === status &&
      (status === "ended" || pill.dataset.sort === sort);
    pill.setAttribute("aria-pressed", String(active));
  });
}

// setupBackToTop
/**
 * Wires the back-to-top button and shows it after scrolling down 400px.
 * @param {HTMLElement | null} btn - The back-to-top button.
 * @returns {void}
 */
function setupBackToTop(btn) {
  if (!btn) return;
  btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  btn.classList.add("hidden");

  // The home page runs again on every visit; attach the scroll listener only once.
  if (scrollHandlerAttached) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("hidden", window.scrollY <= 400);
  });
  scrollHandlerAttached = true;
}
