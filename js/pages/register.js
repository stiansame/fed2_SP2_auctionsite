import { apiPost } from "../api.js";
import { navigate } from "../router.js";
import { showFeedback, hideFeedback, showToast, setPageTitle } from "../ui.js";

// registerPage
/**
 * Renders the registration page and handles account creation.
 * @async
 * @param {{ mountEl?: HTMLElement }} param0 - Router view options with optional mount element.
 * @returns {Promise<void>}
 */
export async function registerPage({ mountEl }) {
  hideFeedback();

  setPageTitle("Register");

  const mount = mountEl || document.getElementById("app-view");
  if (!mount) return;

  mount.innerHTML = `
    <section class="card card-pad max-w-lg mx-auto">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">Register</h1>
          <p class="text-sm text-brand-muted leading-relaxed">You must register with a <strong>@stud.noroff.no</strong> email.</p>
        </div>
        <a class="btn-secondary hover:no-underline hover:font-semibold" href="#/">← Back</a>
      </div>

      <form id="register-form" class="mt-4 flex flex-col gap-3">
        <div>
          <label class="text-sm font-medium text-brand-ink" for="name">Username</label>
          <input class="form-control" id="name" type="text" placeholder="yourname" required />
        </div>

        <div>
          <label class="text-sm font-medium text-brand-ink" for="email">Email</label>
          <input class="form-control" id="email" type="email" placeholder="name@stud.noroff.no" required />
        </div>

        <div>
          <label class="text-sm font-medium text-brand-ink" for="password">Password</label>
          <input class="form-control" id="password" type="password" placeholder="••••••••" required />
        </div>

        <button class="btn-primary" type="submit">Create account</button>

        <p class="text-sm text-brand-muted">
          Already registered? <a class="text-brand-accent" href="#/login">Login</a>
        </p>
      </form>
    </section>
  `;

  const form = mount.querySelector("#register-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    hideFeedback();

    const name = mount.querySelector("#name").value.trim();
    const email = mount.querySelector("#email").value.trim();
    const password = mount.querySelector("#password").value;

    if (!email.endsWith("@stud.noroff.no")) {
      const msg = "Email must end with @stud.noroff.no";
      showFeedback(msg);
      showToast(msg, "error"); // toast for validation error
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
      showFeedback(msg);
      showToast(msg, "error"); // toast on error
    }
  };
}
