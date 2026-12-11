// creditsBadgeHTML
/**
 * Renders the round credits badge used in the header and on your own profile.
 * @param {number | null} credit - Credit balance; shows "—" while unknown.
 * @returns {string} HTML string.
 */
export function creditsBadgeHTML(credit) {
  return `
    <span
      class="badge-accent inline-flex items-center gap-2 px-3 h-9 rounded-full text-sm leading-none"
      title="Available credits"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" class="h-4 w-4">
        <path
          d="M3 6a2 2 0 0 1 2-2h9a1 1 0 1 1 0 2H5a1 1 0 0 0 0 2h11a1 1 0 0 1 1 1v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6zm11 4a1 1 0 1 0 0 2h3v-2h-3z"
          fill="currentColor"
        />
      </svg>
      ${credit ?? "—"}
    </span>
  `;
}
