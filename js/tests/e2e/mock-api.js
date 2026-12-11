// Shared mocked Noroff API for the e2e tests: no real network or login needed.

const person = (name) => ({
  name,
  email: `${name}@stud.noroff.no`,
  avatar: { url: "", alt: "" },
  banner: { url: "", alt: "" },
});

export const seller = person("seller");
export const bidder = person("bidder");

const bids = [
  {
    id: "b1",
    amount: 5,
    bidder: person("other"),
    created: "2026-12-02T10:00:00Z",
  },
  { id: "b2", amount: 8, bidder, created: "2026-12-03T10:00:00Z" },
];

export const activeListing = {
  id: "l1",
  title: "Vintage vase",
  description: "A mocked listing.",
  media: [],
  tags: [],
  created: "2026-12-01T10:00:00Z",
  updated: "2026-12-01T10:00:00Z",
  endsAt: "2099-01-01T10:00:00Z",
  seller,
  bids,
  _count: { bids: bids.length },
};

export const endedListing = {
  ...activeListing,
  id: "l2",
  title: "Desk lamp",
  endsAt: "2020-01-01T10:00:00Z",
};

// Inline SVG images so the gallery tests need no network.
const svg = (color) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="${color}"/></svg>`)}`;

export const galleryListing = {
  ...activeListing,
  id: "l3",
  title: "Camera kit",
  media: ["#2563eb", "#16a34a", "#dc2626"].map((c, i) => ({
    url: svg(c),
    alt: `Camera ${i + 1}`,
  })),
};

/**
 * Routes every Noroff API call to mocked data and records each request.
 * @param {import("@playwright/test").Page} page - Page to mock.
 * @returns {Promise<Array<{ method: string, path: string, body: unknown }>>} Live list of recorded requests.
 */
export async function mockApi(page) {
  const requests = [];
  await page.route(/\/auction\/|\/auth\//, (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    requests.push({
      method: req.method(),
      path,
      body: req.postDataJSON?.() ?? null,
    });

    if (path.endsWith("/auth/login")) {
      return route.fulfill({
        json: {
          data: { accessToken: "t", name: "bidder", email: bidder.email },
        },
      });
    }
    let data = [];
    if (/\/listings\/[^/]+\/bids$/.test(path)) data = {};
    else if (/\/auction\/listings(\/search)?$/.test(path))
      data =
        req.method() === "POST"
          ? { ...activeListing, id: "new" }
          : [activeListing, endedListing];
    else if (/\/listings\/[^/]+$/.test(path))
      data = path.endsWith("/l2")
        ? endedListing
        : path.endsWith("/l3")
          ? galleryListing
          : activeListing;
    else if (/\/profiles\/[^/]+$/.test(path))
      data = { ...person(path.split("/").pop()), bio: "Hello", credits: 1000 };
    else if (/\/profiles\/[^/]+\/bids$/.test(path))
      data = [{ ...bids[1], listing: activeListing }];
    else if (/\/profiles\/[^/]+\/(listings|wins)$/.test(path))
      data = [activeListing];
    return route.fulfill({ json: { data, meta: {} } });
  });
  return requests;
}

/**
 * Logs a user in before the app loads by seeding localStorage.
 * @param {import("@playwright/test").Page} page - Page to log in on.
 * @param {string} name - User name to log in as.
 * @returns {Promise<void>}
 */
export async function loginAs(page, name) {
  await page.addInitScript((n) => {
    localStorage.setItem(
      "auction_auth_v2",
      JSON.stringify({
        token: "t",
        user: { name: n, email: `${n}@stud.noroff.no`, credit: 1000 },
      }),
    );
  }, name);
}
