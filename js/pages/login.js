// ./js/pages/login.js
import { apiPost } from "../api.js";
import { setAuth, maybeRefreshCredit } from "../state.js";
import { navigate } from "../router.js";
import { renderHeader } from "../components/header.js";
import { hideFeedback, showError } from "../components/feedback.js";
import { showToast } from "../components/toast.js";
import { setPageTitle } from "../layout.js";
import { authFormHTML } from "../components/form.js";

// loginPage
/**
 * Renders the login page and logs the user in, then returns to `returnTo` (or home).
 * @param {{ query?: { returnTo?: string }, mountEl?: HTMLElement }} options - Router view options and query params.
 * @returns {Promise<void>}
 */
export async function loginPage({ query, mountEl }) {
  hideFeedback();

  setPageTitle("Login");

  const mount = mountEl;
  if (!mount) return;

  const returnTo = query?.returnTo ? decodeURIComponent(query.returnTo) : "/";

  mount.innerHTML = authFormHTML({
    title: "Login",
    intro: "Use your registered account to bid and create listings.",
    formId: "login-form",
    fields: [
      {
        id: "email",
        label: "Email",
        type: "email",
        placeholder: "name@stud.noroff.no",
      },
      {
        id: "password",
        label: "Password",
        type: "password",
        placeholder: "••••••••",
      },
    ],
    submitLabel: "Login",
    footer: `No account? <a class="text-brand-accent" href="#/register">Register</a>`,
  });

  const form = mount.querySelector("#login-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    hideFeedback();

    const email = mount.querySelector("#email").value.trim();
    const password = mount.querySelector("#password").value;

    try {
      const res = await apiPost("/auth/login", { email, password });

      // ✅ Handle both response shapes: res or res.data
      const payload = res?.data ?? res;

      const token = payload?.accessToken || payload?.token;
      const name = payload?.name;
      const userEmail = payload?.email ?? email;

      if (!token) {
        console.log("Login response payload:", res);
        throw new Error("Login succeeded but no access token was returned.");
      }

      setAuth({
        token,
        user: { name, email: userEmail },
      });

      const credit = await maybeRefreshCredit();
      renderHeader({ credit });

      // ✅ toast on success
      showToast("Logged in successfully!");

      navigate(returnTo || "/");
    } catch (err) {
      console.error(err);
      const msg = err?.message || "Login failed.";
      showError(msg);
    }
  };
}
