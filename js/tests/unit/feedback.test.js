import { describe, it, expect, beforeEach } from "vitest";
import { showError } from "../../components/feedback.js";

describe("showError", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="feedback" class="hidden"><p id="feedback-text"></p></div>
      <div id="toast-root"></div>`;
  });

  it("shows the message in the feedback box and as an error toast", () => {
    showError("Nope <b>");
    expect(document.getElementById("feedback").classList).not.toContain(
      "hidden",
    );
    expect(document.getElementById("feedback-text").textContent).toBe(
      "Nope <b>",
    );
    const toast = document.getElementById("toast-root").firstElementChild;
    expect(toast.textContent).toContain("Nope <b>");
    expect(toast.className).toContain("bg-red-100");
  });
});
