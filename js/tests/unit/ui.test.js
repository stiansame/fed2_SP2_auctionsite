// ui.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { formatTimeLeft } from "../../ui.js";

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
