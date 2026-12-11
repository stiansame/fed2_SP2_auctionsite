import { apiGet } from "./api.js";
import { showToast } from "./components/toast.js";

const KEY = "auction_auth_v2";

// getAuth
/**
 * Reads and normalizes the stored auth state from localStorage.
 * Credit lives on the user object (user.credit).
 * @returns {{ isLoggedIn: boolean, token: string | null, user: Object | null }}
 * Current authentication state.
 */
export function getAuth() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return { isLoggedIn: false, token: null, user: null };
    }

    const parsed = JSON.parse(raw);
    const token = parsed?.token || null;
    let user = parsed?.user || null;

    // Migrate the old format (credit on the top level) once, so logged-in users keep their credit.
    if (parsed && "credit" in parsed) {
      user = { ...user, credit: parsed.credit ?? user?.credit ?? null };
      if (token) localStorage.setItem(KEY, JSON.stringify({ token, user }));
    }

    return {
      isLoggedIn: Boolean(token),
      token,
      user,
    };
  } catch (e) {
    console.warn("Auth storage corrupted. Clearing.", e);
    localStorage.removeItem(KEY);
    return { isLoggedIn: false, token: null, user: null };
  }
}

// setAuth
/**
 * Stores the auth token and user in localStorage, resetting credit.
 * @param {{ token: string, user?: Object }} options - Auth payload with token and user info.
 * @returns {void}
 */
export function setAuth({ token, user }) {
  if (!token) throw new Error("setAuth called without token");
  localStorage.setItem(
    KEY,
    JSON.stringify({
      token,
      user: { ...user, credit: null },
    }),
  );
}

// setUser
/**
 * Merges data into the stored user while preserving token and credit.
 * @param {Object} userUpdate - Partial user data to merge into the stored user.
 * @returns {void}
 * @throws {Error} If no user is logged in.
 */
export function setUser(userUpdate) {
  const auth = getAuth();
  if (!auth.token) throw new Error("setUser called without a logged-in user");

  localStorage.setItem(
    KEY,
    JSON.stringify({
      token: auth.token,
      user: { ...auth.user, ...userUpdate },
    }),
  );
}

// setCredit
/**
 * Updates the stored credit amount for the current user.
 * @param {number | null} credit - New credit value.
 * @returns {void}
 * @throws {Error} If no user is logged in.
 */
export function setCredit(credit) {
  if (!getAuth().token)
    throw new Error("setCredit called without a logged-in user");
  setUser({ credit });
}

// logout
/**
 * Clears all stored authentication state and logs the user out.
 * @returns {void}
 */
export function logout() {
  localStorage.removeItem(KEY);
  showToast("Logout Successful!");
}

// maybeRefreshCredit
/**
 * Optionally refreshes the user's profile and credit if logged in.
 * @returns {Promise<number | null>} Latest credit value, or null if unavailable.
 */
export async function maybeRefreshCredit() {
  const auth = getAuth();
  if (!auth.isLoggedIn || !auth.user?.name) return null;

  try {
    const res = await apiGet(`/profiles/${auth.user.name}`);

    // Swagger response: { data: { name, email, avatar, credits, ... }, meta: {} }
    const profile = res?.data || {};

    // Update stored user with whatever we got back (incl. avatar)
    setUser({
      name: profile.name ?? auth.user.name,
      email: profile.email ?? auth.user.email,
      avatar: profile.avatar ?? auth.user.avatar,
    });

    const credit = profile.credits ?? null;

    if (typeof credit === "number") {
      setCredit(credit);
      return credit;
    }

    return auth.user.credit ?? null;
  } catch (err) {
    console.warn("maybeRefreshCredit failed:", err);
    return auth.user.credit ?? null;
  }
}
