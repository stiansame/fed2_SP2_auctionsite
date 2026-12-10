import { getAuth } from "./state.js";

// navigate
/**
 * Updates the URL hash to navigate to a new route.
 * @param {string} path - Application route path (e.g. "/login").
 * @returns {void}
 */
export function navigate(path) {
  window.location.hash = `#${path}`;
}

// parseQuery
/**
 * Parses a URL query string into a plain object.
 * @param {string} [queryString] - Query string without the leading "?".
 * @returns {Object<string, string>} Parsed query parameters.
 */
function parseQuery(queryString) {
  const params = new URLSearchParams(queryString || "");
  return Object.fromEntries(params.entries());
}

// matchRoute
/**
 * Matches a path against a route pattern and extracts route params.
 * @param {string} path - Actual path from the URL.
 * @param {string} routePath - Route pattern (e.g. "/listing/:id").
 * @returns {Object<string, string> | null} Params object if matched, otherwise null.
 */
function matchRoute(path, routePath) {
  const pathParts = path.split("/").filter(Boolean);
  const routeParts = routePath.split("/").filter(Boolean);
  if (pathParts.length !== routeParts.length) return null;

  const params = {};
  for (let i = 0; i < routeParts.length; i++) {
    const rp = routeParts[i];
    const pp = pathParts[i];
    if (rp.startsWith(":")) params[rp.slice(1)] = pp;
    else if (rp !== pp) return null;
  }
  return params;
}

// setView
/**
 * Toggles between the home view and app view wrappers.
 * @param {string} path - Current route path.
 * @returns {{ mountEl: HTMLElement | null }} Mount element for route content.
 */
function setView(path) {
  const homeView = document.getElementById("home-view");
  const appView = document.getElementById("app-view");

  // If you haven't added the wrappers yet, fail gracefully.
  if (!homeView || !appView)
    return { mountEl: document.getElementById("main") };

  const isHome = path === "/" || path === "";

  if (isHome) {
    homeView.classList.remove("hidden");
    appView.classList.add("hidden");
    appView.innerHTML = ""; // clean old page
    return { mountEl: null }; // home does not render into appView
  }

  homeView.classList.add("hidden");
  appView.classList.remove("hidden");
  return { mountEl: appView };
}

// renderNotFound
/**
 * Renders a 404 view for paths that match no route.
 * @param {HTMLElement | null} mountEl - Mount element for route content.
 * @returns {void}
 */
function renderNotFound(mountEl) {
  document.title = "Noroff TradeHub | Page not found";
  if (!mountEl) return;
  mountEl.innerHTML = `
    <section class="card card-pad max-w-lg mx-auto text-center">
      <h1 class="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p class="mt-3 text-sm text-brand-muted leading-relaxed">The page you are looking for does not exist or has been moved.</p>
      <a href="#/" class="mt-6 inline-block font-medium hover:underline text-brand-accent">← Listings</a>
    </section>
  `;
}

// createRouter
/**
 * Sets up the hash-based router and route handling.
 * @param {Array<{ path: string, view: Function, protected?: boolean }>} routes - Route configuration list.
 * @returns {void}
 */
export function createRouter(routes) {
  async function handleRoute() {
    const hash = window.location.hash || "#/";
    const [rawPath, rawQuery] = hash.slice(1).split("?");
    const path = rawPath || "/";
    const query = parseQuery(rawQuery);

    //default ducument title
    document.title = "Noroff TradeHub | Home & Listings";

    // Toggle home vs app view
    const { mountEl } = setView(path);

    for (const r of routes) {
      const params = matchRoute(path, r.path);
      if (!params) continue;

      // Guard protected routes
      if (r.protected) {
        const { isLoggedIn } = getAuth();
        if (!isLoggedIn) {
          const returnTo = encodeURIComponent(path);
          navigate(`/login?returnTo=${returnTo}`);
          return;
        }
      }

      // Render
      await r.view({ params, query, path, mountEl });
      return;
    }

    renderNotFound(mountEl);
  }

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("load", handleRoute);

  // 🔑 IMPORTANT: run once now (handles refresh + initial load)
  handleRoute();
}
