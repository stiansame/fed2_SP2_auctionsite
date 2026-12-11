import { apiPost } from "../api.js";
import { navigate } from "../router.js";
import { hideFeedback, showError } from "../components/feedback.js";
import { showToast } from "../components/toast.js";
import { setPageTitle } from "../layout.js";
import { authFormHTML } from "../components/form.js";

// registerPage
/**
 * Renders the registration page and handles account creation.
 * @param {{ mountEl?: HTMLElement }} options - Router view options with optional mount element.
 * @returns {Promise<void>}
 */
export async function registerPage({ mountEl }) {
  hideFeedback();

  setPageTitle("Register");

  const mount = mountEl;
  if (!mount) return;

  mount.innerHTML = authFormHTML({
    title: "Register",
    intro: "You must register with a <strong>@stud.noroff.no</strong> email.",
    formId: "register-form",
    fields: [
      { id: "name", label: "Username", placeholder: "yourname" },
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
    submitLabel: "Create account",
    footer: `Already registered? <a class="text-brand-accent" href="#/login">Login</a>`,
  });

  const form = mount.querySelector("#register-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    hideFeedback();

    const name = mount.querySelector("#name").value.trim();
    const email = mount.querySelector("#email").value.trim();
    const password = mount.querySelector("#password").value;

    if (!email.endsWith("@stud.noroff.no")) {
      const msg = "Email must end with @stud.noroff.no";
      showError(msg); // toast for validation error
      return;
    }

    try {
      await apiPost("/auth/register", { name, email, password });

      //  toast on success
      showToast("Account created successfully! You can now log in.");

      navigate("/login");
    } catch (err) {
      console.error(err);
      const msg = err?.message || "Registration failed.";
      showError(msg); // toast on error
    }
  };
}
