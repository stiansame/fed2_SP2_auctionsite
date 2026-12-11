// Profile page: fetches the data, renders the page and wires the tabs and the edit modal.
import { getAuth, setCredit } from "../../state.js";
import { renderHeader } from "../../components/header.js";
import { hideFeedback, showError } from "../../components/feedback.js";
import { escapeHtml } from "../../utils/format.js";
import { setPageTitle } from "../../layout.js";
import { fetchProfileData } from "./api.js";
import { profileHTML, profileMessageHTML } from "./render.js";
import { editProfileModalHTML, setupEditProfile } from "./edit.js";

// profilePage
/**
 * Renders a user profile page with listings, wins, and bids tabs.
 * @param {{ params?: { name?: string }, mountEl?: HTMLElement }} options - Router view options and route params.
 * @returns {Promise<void>}
 */
export async function profilePage({ params, mountEl }) {
  hideFeedback();

  const mount = mountEl;
  if (!mount) return;

  const { user } = getAuth();
  const activeName = params?.name || user?.name; // from /profile/:name
  const isSelf = !!user?.name && user.name === activeName;

  setPageTitle(`${activeName}'s profile`);

  if (!activeName) {
    mount.innerHTML = profileMessageHTML(
      "Profile",
      ["Unable to determine which profile to show."],
      true,
    );
    return;
  }

  mount.innerHTML = profileMessageHTML("Profile", ["Loading profile…"]);

  try {
    const data = await fetchProfileData(activeName, isSelf);
    const { profile } = data;
    const name = profile?.name || activeName;
    const credits = typeof profile?.credits === "number" ? profile.credits : 0;

    if (isSelf) {
      // Persist credits + sync header badge only for your own profile
      setCredit(credits);
      renderHeader({ credit: credits, avatar: profile?.avatar, name });
    }

    mount.innerHTML =
      profileHTML({
        ...data,
        name,
        email: profile?.email || user?.email || "",
        credits,
        isSelf,
      }) + editProfileModalHTML(profile?.banner?.url || "");

    setupTabs(mount);
    setupEditProfile(mount, name, profile, () =>
      profilePage({ params, mountEl: mount }),
    );
  } catch (err) {
    console.error(err);
    const msg = err?.message || "Failed to load profile.";
    showError(msg);
    mount.innerHTML = profileMessageHTML(
      "Hello there.",
      [
        "We ran into an issue - Server says:",
        `<b>${escapeHtml(msg)}</b>`,
        "You need to be registered and logged in to view profiles.",
      ],
      true,
    );
  }
}

// setupTabs
/**
 * Wires the profile tabs: clicking a tab shows its panel and marks it active.
 * @param {HTMLElement} mount - Element the profile page is rendered in.
 * @returns {void}
 */
function setupTabs(mount) {
  const tabButtons = mount.querySelectorAll("[data-tab]");

  const setActiveTab = (name) => {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === name;
      btn.classList.toggle("border-b-brand-ink", active);
      btn.classList.toggle("text-brand-ink", active);
      btn.classList.toggle("text-brand-muted", !active);
      btn.classList.toggle("border-transparent", !active);
      mount
        .querySelector(`#panel-${btn.dataset.tab}`)
        ?.classList.toggle("hidden", !active);
    });
  };

  tabButtons.forEach((btn) =>
    btn.addEventListener("click", () => setActiveTab(btn.dataset.tab)),
  );
  if (tabButtons.length) setActiveTab("listings");
}
