// state.test.js
import { describe, it, expect, beforeEach } from "vitest";
import { getAuth, setAuth, setCredit, setUser } from "../../state.js";
import { showToast } from "../../components/toast.js";

const KEY = "auction_auth_v2";

describe("auth state", () => {
  beforeEach(() => localStorage.clear());

  it("stores credit on the user", () => {
    setAuth({ token: "t", user: { name: "ola" } });
    setCredit(500);
    expect(getAuth().user).toEqual({ name: "ola", credit: 500 });
  });

  it("migrates the old format with credit on the top level", () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ token: "t", user: { name: "ola" }, credit: 42 }),
    );
    expect(getAuth().user.credit).toBe(42);
    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({
      token: "t",
      user: { name: "ola", credit: 42 },
    });
  });

  it("throws when setUser or setCredit run without a token", () => {
    expect(() => setUser({ name: "x" })).toThrow();
    expect(() => setCredit(1)).toThrow();
  });
});

describe("showToast", () => {
  it("keeps at most three toasts and closes one at a time", () => {
    document.body.innerHTML = `<div id="toast-root"></div>`;
    const root = document.getElementById("toast-root");
    ["a", "b", "c", "d"].forEach((m) => showToast(m, "success", 0));

    expect([...root.children].map((el) => el.textContent.trim()[0])).toEqual([
      "b",
      "c",
      "d",
    ]);

    root.children[1].querySelector("button").click();
    expect(root.children.length).toBe(2);
  });
});
