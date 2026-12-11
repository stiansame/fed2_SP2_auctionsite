import { getLayoutElements } from "../layout.js";
import { showToast } from "./toast.js";

// showFeedback
/**
 * Displays a feedback message in the global feedback area.
 * @param {string} message - Message to show to the user.
 * @returns {void}
 */
export function showFeedback(message) {
  const { feedback, feedbackText } = getLayoutElements();
  if (!feedback || !feedbackText) return;

  feedbackText.textContent = message || "Something went wrong.";
  feedback.classList.remove("hidden");
}

// hideFeedback
/**
 * Hides the global feedback area if it is visible.
 * @returns {void}
 */
export function hideFeedback() {
  getLayoutElements().feedback?.classList.add("hidden");
}

// showError
/**
 * Shows an error both in the feedback area and as an error toast.
 * @param {string} message - Error message to show.
 * @returns {void}
 */
export function showError(message) {
  showFeedback(message);
  showToast(message, "error");
}
