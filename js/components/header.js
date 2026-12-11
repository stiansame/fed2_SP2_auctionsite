import { getAuth, logout } from "../state.js";
import { navigate } from "../router.js";
import { getLayoutElements } from "../layout.js";
import { escapeAttr, escapeHtml } from "../utils/format.js";
import { creditsBadgeHTML } from "./credits-badge.js";

// createButtonHTML
/**
 * Renders the round "+" link to the create-listing page.
 * @returns {string} HTML string.
 */
function createButtonHTML() {
  return `
    <a
      href="#/create"
      class="inline-flex h-9 w-9 items-center justify-center
             rounded-full border border-brand-border bg-white
             shadow
             hover:bg-slate-50
             hover:ring-2 hover:ring-slate-300 hover:ring-offset-2 hover:ring-offset-white
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white
             text-[10px] text-brand-accent"
      title="Create listing"
      aria-label="Create listing"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" class="h-3.5 w-3.5">
        <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </a>
  `;
}

// profileMenuHTML
/**
 * Renders the avatar button and its dropdown with Profile and Logout.
 * @param {{ displayName: string, avatarUrl: string, avatarAlt: string }} user - What to show on the button.
 * @returns {string} HTML string.
 */
function profileMenuHTML({ displayName, avatarUrl, avatarAlt }) {
  return `
    <div class="relative inline-block text-left">
      <button
        type="button"
        id="profile-menu-button"
        class="inline-flex items-center justify-center"
        title="Open profile menu"
        aria-haspopup="true"
        aria-expanded="false"
      >
        <div class="w-9 h-9 rounded-full overflow-hidden bg-slate-200 border border-brand-border">
          ${
            avatarUrl
              ? `<img src="${escapeAttr(avatarUrl)}" alt="${escapeAttr(avatarAlt)}" class="h-full w-full object-cover" />`
              : `<div class="h-full w-full flex items-center justify-center text-xs text-brand-muted">
                   ${escapeHtml(displayName[0].toUpperCase())}
                 </div>`
          }
        </div>
        <span class="sr-only">${escapeHtml(displayName)}</span>
      </button>

      <div
        id="profile-menu"
        class="origin-top-right absolute right-0 mt-2 w-40 rounded-md shadow-lg bg-white ring-1 ring-black/5 z-20
               transform transition ease-out duration-150
               opacity-0 scale-95 pointer-events-none"
        role="menu"
        aria-labelledby="profile-menu-button"
      >
        <a
          href="#/profile"
          class="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 no-underline hover:no-underline"
          role="menuitem"
        >
          Profile
        </a>
        <button
          type="button"
          id="logout-btn"
          class="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 no-underline hover:no-underline"
          role="menuitem"
        >
          Logout
        </button>
      </div>
    </div>
  `;
}

// renderHeader
/**
 * Renders the site header with auth-aware navigation and credit badge.
 * @param {{ credit?: number | null, avatar?: { url?: string, alt?: string } | null, name?: string | null }} [options={}] - Header render options.
 * @returns {void}
 */
export function renderHeader({
  credit = null,
  avatar = null,
  name = null,
} = {}) {
  const header = getLayoutElements().siteHeader;
  if (!header) return;

  const { isLoggedIn, user } = getAuth() || {};
  const displayName = name || user?.name || "Profile";

  const nav = isLoggedIn
    ? creditsBadgeHTML(credit) +
      createButtonHTML() +
      profileMenuHTML({
        displayName,
        // Prefer the avatar passed in (from the profile page), fall back to the stored user
        avatarUrl: avatar?.url || user?.avatar?.url || "",
        avatarAlt: avatar?.alt || user?.avatar?.alt || `${displayName} avatar`,
      })
    : `
      <a href="#/login" class="btn-secondary hover:no-underline hover:font-semibold">Login</a>
      <a href="#/register" class="btn-primary hover:no-underline hover:font-semibold">Register</a>
    `;

  header.innerHTML = `
    <div class="container-page py-3 flex items-center justify-between gap-3">
      <a href="#/" class="font-heading text-lg font-semibold tracking-tight text-brand-ink no-underline hover:no-underline">
        Noroff TradeHub
      </a>
      <nav class="flex items-center gap-2" aria-label="Primary navigation">${nav}</nav>
    </div>
  `;

  if (isLoggedIn) setupProfileMenu(header);
}

// setupProfileMenu
/**
 * Wires the profile dropdown: toggle on click, close on outside click or Escape, and logout.
 * @param {HTMLElement} header - The rendered site header.
 * @returns {void}
 */
function setupProfileMenu(header) {
  const menuButton = header.querySelector("#profile-menu-button");
  const menu = header.querySelector("#profile-menu");
  if (!menuButton || !menu) return;

  let menuOpen = false;

  const setOpen = (open) => {
    menuOpen = open;
    menu.classList.toggle("opacity-0", !open);
    menu.classList.toggle("scale-95", !open);
    menu.classList.toggle("pointer-events-none", !open);
    menu.classList.toggle("opacity-100", open);
    menu.classList.toggle("scale-100", open);
    menu.classList.toggle("pointer-events-auto", open);
    menuButton.setAttribute("aria-expanded", String(open));

    // Close on outside click / Esc while open
    if (open) {
      document.addEventListener("click", onDocumentClick);
      document.addEventListener("keydown", onKeydown);
    } else {
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeydown);
    }
  };

  function onDocumentClick(event) {
    if (!header.contains(event.target)) setOpen(false);
  }

  function onKeydown(event) {
    if (event.key !== "Escape") return;
    setOpen(false);
    menuButton.focus();
  }

  menuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!menuOpen);
  });

  // Prevent clicks inside the menu from bubbling and instantly closing it
  menu.addEventListener("click", (event) => event.stopPropagation());

  header.querySelector("#logout-btn")?.addEventListener("click", () => {
    if (menuOpen) setOpen(false);
    logout();
    // Re-render header as logged-out, then go home (the router loads listings)
    renderHeader({ credit: null });
    navigate("/");
  });
}
