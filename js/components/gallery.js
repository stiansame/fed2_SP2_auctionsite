// Image gallery for the listing page: a swipeable carousel built on CSS scroll-snap,
// with chevrons, arrow keys, thumbnails (desktop) and dots + counter (mobile).
import { escapeAttr } from "../utils/format.js";

// The first image is the page's largest element (LCP), so it loads first; the rest wait.
const EAGER = 'loading="eager" fetchpriority="high"';
const LAZY = 'loading="lazy" decoding="async"';

const CHEVRON_BTN =
  "absolute top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-brand-ink shadow-md hover:bg-white disabled:invisible";

/**
 * Renders a chevron button.
 * @param {"prev" | "next"} dir - Direction.
 * @returns {string} HTML string.
 */
const chevronHTML = (dir) => `
  <button type="button" data-gallery-${dir} class="${CHEVRON_BTN} ${dir === "prev" ? "left-3" : "right-3"}"
    aria-label="${dir === "prev" ? "Previous image" : "Next image"}">
    <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="${dir === "prev" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"}" />
    </svg>
  </button>
`;

// slideIndex
/**
 * Works out which slide is showing from the track's scroll position.
 * @param {number} scrollLeft - Horizontal scroll position of the track.
 * @param {number} slideWidth - Width of one slide (the track's visible width).
 * @param {number} count - Number of slides.
 * @returns {number} Index of the current slide, from 0 to count - 1.
 */
export function slideIndex(scrollLeft, slideWidth, count) {
  if (!slideWidth || count < 1) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(scrollLeft / slideWidth)));
}

// galleryHTML
/**
 * Renders the listing images. One image is shown as a plain picture; more images get the carousel.
 * @param {Array<{ url: string, alt: string }>} mediaItems - Listing images.
 * @param {string} title - Listing title, used as alt text fallback.
 * @returns {string} HTML string.
 */
export function galleryHTML(mediaItems, title) {
  if (!mediaItems.length) {
    return `
      <div class="-mx-4 flex aspect-square items-center justify-center bg-slate-100 text-sm text-brand-muted sm:mx-0 sm:rounded-xl">
        No images provided.
      </div>
    `;
  }

  if (mediaItems.length === 1) {
    return `
      <img
        id="main-listing-image"
        src="${escapeAttr(mediaItems[0].url)}"
        alt="${escapeAttr(mediaItems[0].alt || title)}"
        class="-mx-4 block aspect-square w-[calc(100%+2rem)] max-w-none bg-slate-100 object-cover sm:mx-0 sm:w-full sm:rounded-xl"
        ${EAGER}
      />
    `;
  }

  const count = mediaItems.length;
  const slides = mediaItems
    .map(
      (m, i) => `
        <div class="w-full flex-none snap-center" role="group" aria-roledescription="slide" aria-label="Image ${i + 1} of ${count}">
          <img src="${escapeAttr(m.url)}" alt="${escapeAttr(m.alt || title)}" class="aspect-square w-full bg-slate-100 object-cover" ${i ? LAZY : EAGER} />
        </div>
      `,
    )
    .join("");

  const dots = mediaItems
    .map(
      (_, i) =>
        `<span data-gallery-dot class="h-1.5 w-1.5 rounded-full ${i ? "bg-slate-300" : "bg-brand-ink"}"></span>`,
    )
    .join("");

  const thumbs = mediaItems
    .map(
      (m, i) => `
        <button
          type="button"
          class="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
            i === 0
              ? "border-brand-accent opacity-100"
              : "border-brand-border opacity-80 hover:opacity-100"
          }"
          data-media-index="${i}"
          aria-label="Show image ${i + 1}"
        >
          <img src="${escapeAttr(m.url)}" alt="" class="h-full w-full object-cover" loading="lazy" />
        </button>
      `,
    )
    .join("");

  return `
    <div data-gallery class="relative -mx-4 sm:mx-0">
      <div
        data-gallery-track
        class="scrollbar-none flex snap-x snap-mandatory overflow-x-auto motion-safe:scroll-smooth sm:rounded-xl"
        role="region"
        aria-roledescription="carousel"
        aria-label="Images of ${escapeAttr(title)}"
        tabindex="0"
      >
        ${slides}
      </div>
      ${chevronHTML("prev")}
      ${chevronHTML("next")}
    </div>
    <div class="mt-3 flex items-center justify-center gap-3 lg:hidden">
      <div class="flex gap-1.5" aria-hidden="true">${dots}</div>
      <p data-gallery-counter class="text-xs text-brand-muted" aria-live="polite">1 / ${count}</p>
    </div>
    <div class="mt-3 hidden gap-2 overflow-x-auto lg:flex">${thumbs}</div>
  `;
}

// setupGallery
/**
 * Wires the carousel: chevrons, arrow keys and thumbnails scroll to a slide; swiping updates
 * the chevrons, thumbnails, dots and counter. Does nothing for listings with one image.
 * @param {HTMLElement} root - Element the gallery is rendered in.
 * @returns {void}
 */
export function setupGallery(root) {
  const track = root.querySelector("[data-gallery-track]");
  if (!track) return;

  const prev = root.querySelector("[data-gallery-prev]");
  const next = root.querySelector("[data-gallery-next]");
  const counter = root.querySelector("[data-gallery-counter]");
  const dots = root.querySelectorAll("[data-gallery-dot]");
  const thumbs = root.querySelectorAll("[data-media-index]");
  const count = track.children.length;
  let current = -1;

  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const goTo = (i) =>
    track.scrollTo({
      left: Math.min(count - 1, Math.max(0, i)) * track.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });

  const update = () => {
    const i = slideIndex(track.scrollLeft, track.clientWidth, count);
    if (i === current) return;
    current = i;
    prev.disabled = i === 0;
    next.disabled = i === count - 1;
    if (counter) counter.textContent = `${i + 1} / ${count}`;
    dots.forEach((d, n) => {
      d.classList.toggle("bg-brand-ink", n === i);
      d.classList.toggle("bg-slate-300", n !== i);
    });
    thumbs.forEach((t, n) => {
      const active = n === i;
      t.classList.toggle("border-brand-accent", active);
      t.classList.toggle("opacity-100", active);
      t.classList.toggle("border-brand-border", !active);
      t.classList.toggle("opacity-80", !active);
    });
  };

  prev.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));
  thumbs.forEach((t) =>
    t.addEventListener("click", () => goTo(Number(t.dataset.mediaIndex))),
  );
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(current - 1);
    else if (e.key === "ArrowRight") goTo(current + 1);
    else return;
    e.preventDefault();
  });
  track.addEventListener("scroll", update, { passive: true });
  update();
}
