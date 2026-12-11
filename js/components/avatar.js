import { escapeAttr } from "../utils/format.js";

// avatarHTML
/**
 * Renders a small round avatar, or a grey placeholder when there is no image.
 * The alt text is empty because the person's name is always shown next to it.
 * @param {string | null | undefined} url - Avatar image URL.
 * @param {string} classes - Size and extra classes, e.g. "h-6 w-6".
 * @returns {string} HTML string.
 */
export function avatarHTML(url, classes) {
  return url && typeof url === "string"
    ? `<img src="${escapeAttr(url)}" alt="" class="${classes} rounded-full object-cover" loading="lazy" />`
    : `<span class="${classes} rounded-full bg-slate-200" aria-hidden="true"></span>`;
}
