import { getAuth } from "./state.js";
import { showView, renderNotFound } from "./layout.js";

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

    const mountEl = showView(path);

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
