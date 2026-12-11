import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  buildListingsRequest,
  filterListings,
  PAGE_SIZE,
} from "../../pages/home/model.js";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
});
afterEach(() => vi.useRealTimers());

describe("buildListingsRequest", () => {
  it("uses /listings without a search, with paging and the active hint", () => {
    const { path, query } = buildListingsRequest({
      q: "",
      sort: "ends_asc",
      status: "active",
      page: 2,
    });
    expect(path).toBe("/listings");
    expect(query).toMatchObject({
      sort: "endsAt",
      sortOrder: "asc",
      _active: true,
      limit: PAGE_SIZE,
      page: 2,
    });
    expect(query).not.toHaveProperty("q");
  });

  it("uses the search endpoint, except for ended listings", () => {
    const base = { q: "vase", sort: "bids_desc", page: 1 };
    expect(buildListingsRequest({ ...base, status: "all" })).toMatchObject({
      path: "/listings/search",
      query: { q: "vase", sort: "created", sortOrder: "desc" },
    });
    const ended = buildListingsRequest({ ...base, status: "ended" });
    expect(ended.path).toBe("/listings");
    expect(ended.query._active).toBe(false);
  });
});

describe("filterListings", () => {
  const old = (id, extra) => ({ id, endsAt: "2025-01-01T00:00:00Z", ...extra });
  const live = (id, extra) => ({
    id,
    endsAt: "2026-02-01T00:00:00Z",
    ...extra,
  });
  const ids = (list) => list.map((l) => l.id);

  it("filters by status", () => {
    const list = [old("a"), live("b")];
    expect(
      ids(filterListings(list, { q: "", sort: "ends_asc", status: "ended" })),
    ).toEqual(["a"]);
    expect(
      ids(filterListings(list, { q: "", sort: "ends_asc", status: "active" })),
    ).toEqual(["b"]);
    expect(
      filterListings(list, { q: "", sort: "ends_asc", status: "all" }),
    ).toHaveLength(2);
  });

  it("text-filters ended listings on title or description", () => {
    const list = [
      old("a", { title: "Red vase" }),
      old("b", { description: "a VASE" }),
      old("c", { title: "Lamp" }),
    ];
    expect(
      ids(
        filterListings(list, { q: "vase", sort: "ends_asc", status: "ended" }),
      ),
    ).toEqual(["a", "b"]);
  });

  it("sorts by ending soon, most bids and newest", () => {
    const list = [
      live("a", {
        endsAt: "2026-03-01T00:00:00Z",
        created: "2025-12-01T00:00:00Z",
        _count: { bids: 1 },
      }),
      live("b", {
        endsAt: "2026-01-05T00:00:00Z",
        created: "2025-12-20T00:00:00Z",
        bids: [{}, {}, {}],
      }),
      live("c", { endsAt: undefined, created: undefined, _count: { bids: 2 } }),
    ];
    const run = (sort) =>
      ids(filterListings(list, { q: "", sort, status: "all" }));
    expect(run("ends_asc")).toEqual(["b", "a", "c"]);
    expect(run("bids_desc")).toEqual(["b", "c", "a"]);
    expect(run("created_desc")).toEqual(["b", "a", "c"]);
  });
});
