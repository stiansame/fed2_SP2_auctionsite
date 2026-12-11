// ui.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { formatTimeLeft } from "../../utils/format.js";
import { timeLeftUrgency, auctionProgress } from "../../utils/auction.js";

describe("formatTimeLeft", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
  });

  afterEach(() => vi.useRealTimers());

  it("shows days and hours", () => {
    expect(formatTimeLeft("2026-01-03T15:00:00Z")).toBe("2d 3h");
  });

  it("shows hours and minutes", () => {
    expect(formatTimeLeft("2026-01-01T14:30:00Z")).toBe("2h 30m");
  });

  it("shows minutes", () => {
    expect(formatTimeLeft("2026-01-01T12:45:00Z")).toBe("45m");
  });

  it("shows Ended when the time has passed", () => {
    expect(formatTimeLeft("2026-01-01T11:00:00Z")).toBe("Ended");
  });

  it("returns an empty string for empty or invalid input", () => {
    expect(formatTimeLeft("")).toBe("");
    expect(formatTimeLeft("not a date")).toBe("");
  });
});

describe("timeLeftUrgency", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
  });

  afterEach(() => vi.useRealTimers());

  it("is critical under one hour", () => {
    expect(timeLeftUrgency("2026-01-01T12:59:00Z")).toBe("critical");
  });

  it("is soon under 24 hours", () => {
    expect(timeLeftUrgency("2026-01-01T13:00:00Z")).toBe("soon");
    expect(timeLeftUrgency("2026-01-02T11:59:00Z")).toBe("soon");
  });

  it("is normal from 24 hours", () => {
    expect(timeLeftUrgency("2026-01-02T12:00:00Z")).toBe("normal");
  });

  it("is ended when the time has passed", () => {
    expect(timeLeftUrgency("2026-01-01T12:00:00Z")).toBe("ended");
  });
});

describe("auctionProgress", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
  });

  afterEach(() => vi.useRealTimers());

  it("returns the elapsed share as a percentage", () => {
    expect(
      auctionProgress("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z"),
    ).toBe(50);
  });

  it("never goes below 2 for a fresh auction", () => {
    expect(
      auctionProgress("2026-01-01T12:00:00Z", "2026-02-01T00:00:00Z"),
    ).toBe(2);
  });

  it("is 100 when the auction has ended", () => {
    expect(
      auctionProgress("2025-12-01T00:00:00Z", "2026-01-01T00:00:00Z"),
    ).toBe(100);
  });

  it("falls back to 2 when created is missing", () => {
    expect(auctionProgress(undefined, "2026-01-02T00:00:00Z")).toBe(2);
  });
});
