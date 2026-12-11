// Page layout: the shared elements in index.html and switching between the home and app views.
// The router asks this module for a mount element instead of knowing the DOM itself.

// getLayoutElements
/**
 * Looks up the shared layout elements from index.html. The one place that queries them.
 * @returns {{ homeView: HTMLElement | null, appView: HTMLElement | null, main: HTMLElement | null, feedback: HTMLElement | null, feedbackText: HTMLElement | null, toastRoot: HTMLElement | null, siteHeader: HTMLElement | null }}
 * Layout elements (null when missing).
 */
export function getLayoutElements() {
  const byId = (id) => document.getElementById(id);
  return {
    homeView: byId("home-view"),
    appView: byId("app-view"),
    main: byId("main"),
    feedback: byId("feedback"),
    feedbackText: byId("feedback-text"),
    toastRoot: byId("toast-root"),
    siteHeader: byId("site-header"),
  };
}

// setPageTitle
/**
 * Sets the document title with the Noroff TradeHub prefix.
 * @param {string} [text="Home"] - Page-specific title segment.
 * @returns {void}
 */
export function setPageTitle(text = "Home") {
  document.title = `Noroff TradeHub | ${text}`;
}

// showView
/**
 * Shows the home view for "/" and the app view for every other path.
 * @param {string} path - Current route path.
 * @returns {HTMLElement | null} Element a page renders into, or null for the home view.
 */
export function showView(path) {
  const { homeView, appView, main } = getLayoutElements();
  setPageTitle("Home & Listings");

  // If the wrappers are missing, fail gracefully.
  if (!homeView || !appView) return main;

  const isHome = path === "/" || path === "";
  homeView.classList.toggle("hidden", !isHome);
  appView.classList.toggle("hidden", isHome);

  if (isHome) {
    appView.innerHTML = ""; // clean old page
    return null; // home does not render into appView
  }
  return appView;
}

// renderNotFound
/**
 * Renders a 404 view for paths that match no route.
 * @param {HTMLElement | null} mountEl - Mount element for route content.
 * @returns {void}
 */
export function renderNotFound(mountEl) {
  setPageTitle("Page not found");
  if (!mountEl) return;
  mountEl.innerHTML = `
    <section class="card card-pad max-w-lg mx-auto text-center">
      <h1 class="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p class="mt-3 text-sm text-brand-muted leading-relaxed">The page you are looking for does not exist or has been moved.</p>
      <a href="#/" class="mt-6 inline-block font-medium hover:underline text-brand-accent">← Listings</a>
    </section>
  `;
}
