// api.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiGet, apiPost, apiDelete } from "../../api.js";

describe("apiRequest headers", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => "{}",
    }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  const sentHeaders = () => fetchMock.mock.calls[0][1].headers;

  it("GET sends no Content-Type", async () => {
    await apiGet("/listings");
    expect(sentHeaders()).not.toHaveProperty("Content-Type");
  });

  it("POST with a body sends Content-Type: application/json", async () => {
    await apiPost("/listings", { title: "Vase" });
    expect(sentHeaders()["Content-Type"]).toBe("application/json");
    expect(fetchMock.mock.calls[0][1].body).toBe('{"title":"Vase"}');
  });

  it("DELETE without a body sends no Content-Type", async () => {
    await apiDelete("/listings/1");
    expect(sentHeaders()).not.toHaveProperty("Content-Type");
    expect(fetchMock.mock.calls[0][1].body).toBeNull();
  });
});
