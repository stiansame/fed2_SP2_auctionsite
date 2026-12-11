// Pure helpers that turn API data into what the pages show.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { isListingEnded, topBid, sortBidsDesc } from "../../utils/auction.js";
import { toLocalDateTimeValue } from "../../utils/format.js";
import { toListingView, toMediaItems } from "../../pages/listing/model.js";
import {
  bidStatus,
  enrichBidsWithStatus,
  isValidUrl,
} from "../../pages/profile/model.js";

const bid = (amount, name) => ({ amount, bidder: { name } });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
});
afterEach(() => vi.useRealTimers());

describe("auction helpers", () => {
  it("isListingEnded trusts _active, else the end date", () => {
    expect(isListingEnded({ _active: false, endsAt: "2099-01-01" })).toBe(true);
    expect(isListingEnded({ endsAt: "2025-01-01T00:00:00Z" })).toBe(true);
    expect(isListingEnded({ endsAt: "2099-01-01T00:00:00Z" })).toBe(false);
  });

  it("topBid and sortBidsDesc pick the highest without mutating", () => {
    const bids = [bid(5, "a"), bid(9, "b"), bid(7, "c")];
    expect(topBid(bids).bidder.name).toBe("b");
    expect(sortBidsDesc(bids).map((b) => b.amount)).toEqual([9, 7, 5]);
    expect(bids[0].amount).toBe(5);
    expect(topBid([])).toBeNull();
  });

  it("toLocalDateTimeValue formats for datetime-local, empty when invalid", () => {
    expect(toLocalDateTimeValue("nope")).toBe("");
    expect(toLocalDateTimeValue(null)).toBe("");
    expect(toLocalDateTimeValue("2026-01-01T12:00:00Z")).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
    );
  });
});

describe("listing model", () => {
  it("toMediaItems accepts strings and objects and drops empty urls", () => {
    expect(toMediaItems(["a.jpg", { url: "b.jpg", alt: "B" }, {}])).toEqual([
      { url: "a.jpg", alt: "" },
      { url: "b.jpg", alt: "B" },
    ]);
    expect(toMediaItems(undefined)).toEqual([]);
  });

  it("toListingView works out bids, seller and minimum bid", () => {
    const listing = {
      title: "Vase",
      endsAt: "2026-01-02T12:00:00Z",
      created: "2025-12-31T12:00:00Z",
      seller: { name: "sam" },
      bids: [bid(5, "a"), bid(8, "b")],
    };
    const view = toListingView(listing, {
      isLoggedIn: true,
      user: { name: "sam", credit: 100 },
    });
    expect(view).toMatchObject({
      current: 8,
      minBid: 9,
      bidCount: 2,
      isSeller: true,
      ended: false,
      credit: 100,
      sellerHref: "#/profile/sam",
      progress: 50,
    });
  });
});

describe("profile model", () => {
  const active = {
    endsAt: "2099-01-01T00:00:00Z",
    bids: [bid(5, "me"), bid(3, "x")],
  };
  const ended = {
    endsAt: "2025-01-01T00:00:00Z",
    bids: [bid(5, "x"), bid(3, "me")],
  };

  it("bidStatus covers leading, outbid, won, lost and unknown", () => {
    expect(bidStatus(active, "me")).toBe("leading");
    expect(bidStatus(active, "x")).toBe("outbid");
    expect(bidStatus(ended, "x")).toBe("won");
    expect(bidStatus(ended, "me")).toBe("lost");
    expect(bidStatus(undefined, "me")).toBeNull();
  });

  it("enrichBidsWithStatus looks up each bid's listing", () => {
    const map = new Map([["l1", active]]);
    const out = enrichBidsWithStatus(
      [{ listing: { id: "l1" } }, { listing: { id: "gone" } }],
      map,
      "me",
    );
    expect(out.map((b) => b._status)).toEqual(["leading", null]);
  });

  it("isValidUrl only allows http(s)", () => {
    expect(isValidUrl("https://a.no/x.jpg")).toBe(true);
    expect(isValidUrl("javascript:alert(1)")).toBe(false);
    expect(isValidUrl("")).toBe(false);
  });
});
