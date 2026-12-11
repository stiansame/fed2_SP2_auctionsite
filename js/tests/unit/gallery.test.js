import { describe, it, expect } from "vitest";
import { slideIndex, galleryHTML } from "../../components/gallery.js";

describe("slideIndex", () => {
  it("rounds to the nearest slide and stays in range", () => {
    expect(slideIndex(0, 300, 3)).toBe(0);
    expect(slideIndex(160, 300, 3)).toBe(1);
    expect(slideIndex(9999, 300, 3)).toBe(2);
    expect(slideIndex(-50, 300, 3)).toBe(0);
    expect(slideIndex(100, 0, 3)).toBe(0);
  });
});

describe("galleryHTML", () => {
  const img = (n) => ({ url: `https://a.no/${n}.jpg`, alt: "" });

  it("shows one image without carousel controls", () => {
    const html = galleryHTML([img(1)], "Vase");
    expect(html).not.toContain("data-gallery-track");
    expect(html).toContain('fetchpriority="high"');
  });

  it("builds a labelled carousel where only the first image loads eagerly", () => {
    const html = galleryHTML([img(1), img(2), img(3)], 'Vase "x"');
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain('aria-label="Images of Vase &quot;x&quot;"');
    expect(html).toContain('aria-label="Image 3 of 3"');
    expect(html.match(/fetchpriority="high"/g)).toHaveLength(1);
    expect(html.match(/data-gallery-dot/g)).toHaveLength(3);
  });
});
