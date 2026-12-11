// Profile page: small render helpers. They only return HTML strings.
import { escapeAttr, escapeHtml } from "../../utils/format.js";
import { listingCardHTML, bidCardHTML } from "../../components/listingCard.js";

const backLink = (extra = "") =>
  `<a href="#/" class="btn-secondary ${extra} hover:no-underline hover:font-semibold">← Back</a>`;

/** The tabs on your own profile. The first one is active on load. */
const TABS = [
  { id: "listings", label: "Your listings" },
  { id: "wins", label: "Auctions you've won" },
  { id: "bids", label: "Bid history" },
];

// profileMessageHTML
/**
 * Renders a profile card with a heading and paragraphs (loading, missing name and error states).
 * @param {string} heading - Card heading.
 * @param {string[]} paragraphs - Paragraphs as HTML; escape user data before passing it.
 * @param {boolean} [withBackLink=false] - Adds the "← Back" link.
 * @returns {string} HTML string.
 */
export function profileMessageHTML(heading, paragraphs, withBackLink = false) {
  return `
    <section class="card card-pad max-w-5xl mx-auto">
      <h1 class="text-3xl font-semibold tracking-tight">${escapeHtml(heading)}</h1>
      ${paragraphs.map((p) => `<p class="text-sm text-brand-muted leading-relaxed">${p}</p>`).join("")}
      ${withBackLink ? backLink("mt-3 inline-flex") : ""}
    </section>
  `;
}

// editButtonHTML
/**
 * Renders the round edit button that overlaps the avatar.
 * @returns {string} HTML string.
 */
function editButtonHTML() {
  return `
    <button
      id="edit-profile-btn"
      type="button"
      class="absolute -bottom-1 -right-1 h-8 w-8
             inline-flex items-center justify-center
             rounded-full border border-brand-border bg-white
             shadow
             hover:bg-slate-50
             hover:ring-2 hover:ring-slate-300 hover:ring-offset-2 hover:ring-offset-white
             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white
             text-[10px]"
      aria-label="Edit profile visuals"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" class="h-3.5 w-3.5">
        <path
          d="M4 13.5V16h2.5l7-7-2.5-2.5-7 7zM14.9 7.1l-2-2a1 1 0 0 1 1.4-1.4l2 2a1 1 0 0 1-1.4 1.4z"
          fill="currentColor"
        />
      </svg>
    </button>
  `;
}

// creditsHTML
/**
 * Renders the credits badge shown on your own profile.
 * @param {number} credits - Credit balance.
 * @returns {string} HTML string.
 */
function creditsHTML(credits) {
  return `
    <p class="mt-1 text-sm font-medium text-brand-muted">
      <span class="inline-flex items-center gap-2 h-9 px-3 rounded-full badge-accent text-sm leading-none">
        <svg aria-hidden="true" viewBox="0 0 20 20" class="h-4 w-4">
          <path
            d="M3 6a2 2 0 0 1 2-2h9a1 1 0 1 1 0 2H5a1 1 0 0 0 0 2h11a1 1 0 0 1 1 1v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6zm11 4a1 1 0 1 0 0 2h3v-2h-3z"
            fill="currentColor"
          />
        </svg>
        ${credits}
      </span>
    </p>
  `;
}

// profileHeaderHTML
/**
 * Renders the banner, avatar, name, email, credits and bio.
 * @param {{ profile: Object, name: string, email: string, credits: number, isSelf: boolean }} data - Profile values.
 * @returns {string} HTML string.
 */
function profileHeaderHTML({ profile, name, email, credits, isSelf }) {
  const avatarUrl = profile?.avatar?.url || "";
  const bannerUrl = profile?.banner?.url || "";
  const bio = profile?.bio || "";

  return `
    ${
      bannerUrl
        ? `<div class="rounded-xl overflow-hidden mb-4 border border-brand-border">
             <img src="${escapeAttr(bannerUrl)}" alt="${escapeAttr(profile?.banner?.alt || name + " banner")}" class="w-full h-48 object-cover" />
           </div>`
        : ""
    }

    <div class="flex items-start gap-4 flex-wrap">
      <div class="relative">
        <div class="w-20 h-20 rounded-full overflow-hidden bg-slate-200 border border-brand-border">
          ${
            avatarUrl
              ? `<img src="${escapeAttr(avatarUrl)}" alt="${escapeAttr(profile?.avatar?.alt || name + " avatar")}" class="h-full w-full object-cover" />`
              : `<div class="h-full w-full flex items-center justify-center text-sm text-brand-muted">No avatar</div>`
          }
        </div>
        ${isSelf ? editButtonHTML() : ""}
      </div>

      <div>
        <h2 class="text-lg font-semibold tracking-tight">${escapeHtml(name)}</h2>
        <p class="text-sm text-brand-muted">${escapeHtml(email)}</p>
        ${isSelf ? creditsHTML(credits) : ""}
      </div>
    </div>

    ${
      bio
        ? `<div class="mt-6">
             <h2 class="text-2xl font-semibold tracking-tight">Bio</h2>
             <p class="text-sm text-brand-muted leading-relaxed">${escapeHtml(bio)}</p>
           </div>`
        : ""
    }
  `;
}

// tabsHTML
/**
 * Renders the tab buttons for your own profile. Styling of the active tab is set by setActiveTab.
 * @returns {string} HTML string.
 */
function tabsHTML() {
  return `
    <div class="flex flex-wrap gap-2 border-b border-brand-border mb-4">
      ${TABS.map(
        (t) =>
          `<button type="button" data-tab="${t.id}" class="px-3 py-1 text-sm font-medium border-b-2 border-transparent text-brand-muted hover:text-brand-ink hover:border-b-brand-border">${t.label}</button>`,
      ).join("")}
    </div>
  `;
}

// panelHTML
/**
 * Renders one profile panel: a heading and a grid of cards, or an empty-state message.
 * @param {{ id: string, title: string, items: Array<Object>, renderItem: (item: Object) => string, empty: string, hidden?: boolean }} panel - Panel content.
 * @returns {string} HTML string.
 */
function panelHTML({ id, title, items, renderItem, empty, hidden = false }) {
  return `
    <div id="panel-${id}" class="${hidden ? "hidden" : ""}">
      <h2 class="text-base font-semibold mb-3 tracking-tight">${title}</h2>
      ${
        items.length
          ? `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${items.map(renderItem).join("")}</div>`
          : `<p class="text-sm text-brand-muted">${empty}</p>`
      }
    </div>
  `;
}

// profileHTML
/**
 * Renders the whole profile page. Wins and bids are only shown on your own profile.
 * @param {{ profile: Object, listings: Array<Object>, wins: Array<Object>, bids: Array<Object>, name: string, email: string, credits: number, isSelf: boolean }} data - Profile values.
 * @returns {string} HTML string.
 */
export function profileHTML(data) {
  const { listings, wins, bids, isSelf } = data;

  return `
    <section class="card card-pad max-w-5xl mx-auto">
      <div class="mb-4 flex items-center justify-between">
        <h1 class="text-3xl font-semibold tracking-tight">Profile</h1>
        ${backLink()}
      </div>

      ${profileHeaderHTML(data)}

      <div class="mt-10">
        ${isSelf ? tabsHTML() : ""}
        ${panelHTML({
          id: "listings",
          title: isSelf ? "Your listings" : "Listings",
          items: listings,
          renderItem: listingCardHTML,
          empty: "You haven’t created any listings yet.",
        })}
        ${
          isSelf
            ? panelHTML({
                id: "wins",
                title: "Auctions you've won",
                items: wins,
                renderItem: listingCardHTML,
                empty: "You haven’t won any auctions yet.",
                hidden: true,
              }) +
              panelHTML({
                id: "bids",
                title: "Bid history",
                items: bids,
                renderItem: bidCardHTML,
                empty: "You haven’t placed any bids yet.",
                hidden: true,
              })
            : ""
        }
      </div>
    </section>
  `;
}
