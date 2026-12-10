// router.test.js
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createRouter } from "../../router.js";

describe("createRouter", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="home-view"></div>
      <div id="app-view" class="hidden"></div>
    `;
  });

  it("shows a 404 view for an unknown hash and stays on it", async () => {
    window.location.hash = "#/finnes-ikke";
    const view = vi.fn();

    createRouter([{ path: "/listing/:id", view }]);

    await vi.waitFor(() =>
      expect(document.getElementById("app-view").textContent).toContain(
        "Page not found",
      ),
    );
    expect(view).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#/finnes-ikke");
    expect(document.getElementById("home-view").classList).toContain("hidden");
    expect(document.title).toContain("Page not found");
  });

  it("calls the view of a matching route with its params", async () => {
    window.location.hash = "#/listing/abc";
    const view = vi.fn();

    createRouter([{ path: "/listing/:id", view }]);

    await vi.waitFor(() => expect(view).toHaveBeenCalled());
    expect(view.mock.calls[0][0].params).toEqual({ id: "abc" });
  });
});
