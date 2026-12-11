# 🔨 Noroff TradeHub

Auction site for the Noroff _Semester Project 2_ (FED2). Users register with a `@stud.noroff.no` e-mail, get 1000 credits, create listings with images and bid on other users' auctions through the Noroff Auction API v2. Visitors can browse and search listings without logging in.

For _Portfolio 2_ the project was improved based on the examiner's feedback, and the auction cards, mobile filters and listing page got a redesign on top. The graded version is kept as it was, so both can be compared.

| Before | After |
| --- | --- |
| ![Listings on the graded site](readme/before-home.jpg) | ![Listings on the improved site](readme/after-home.jpg) |
| ![Listing page on the graded site](readme/before-listing.jpg) | ![Listing page on the improved site](readme/after-listing.jpg) |

| Version | Live site | Code |
| --- | --- | --- |
| Improved (`main`) | [sp2-noroff-tradehub-v2](https://sp2-noroff-tradehub-v2.netlify.app/) | [main](https://github.com/stiansame/fed2_SP2_auctionsite) |
| Graded (`innlevert`) | [fed2-sp2-auctionsite](https://fed2-sp2-auctionsite.netlify.app/) | [innlevert](https://github.com/stiansame/fed2_SP2_auctionsite/tree/innlevert) |

[All changes since grading](https://github.com/stiansame/fed2_SP2_auctionsite/compare/innlevert...main)

## 🛠️ Stack

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)
[![Prettier](https://img.shields.io/badge/Prettier-1A2B34?style=for-the-badge&logo=prettier&logoColor=F7B93E)](https://prettier.io/)
[![Netlify](https://img.shields.io/badge/Netlify-0F172A?style=for-the-badge&logo=netlify&logoColor=00C7B7)](https://www.netlify.com/)

No framework. The app is a single page with a hash router, written in plain JavaScript ES modules:

- `js/pages/` holds one folder or file per page. The larger pages are split into fetching (`api.js`), pure data functions (`model.js`), render helpers (`render.js`) and event wiring (`index.js`).
- `js/components/` holds the shared UI: header, cards, gallery, modal, toast, feedback and forms.
- `js/utils/` holds pure formatting and auction helpers.
- `js/layout.js` switches between the home and page views, so the router only matches routes.

Tailwind CSS 3.4 builds `css/style.css`, and Vite builds the site. Vitest runs the unit tests, and Playwright runs the end-to-end tests against a mocked API.

## 🚀 Run locally

You need Node.js and npm.

```sh
git clone https://github.com/stiansame/fed2_SP2_auctionsite.git
cd fed2_SP2_auctionsite
npm install
```

Copy `.env.example` to `.env` and add your Noroff API key as `VITE_NOROFF_API_KEY`. Vite builds the key into the site, so the app cannot talk to the API without it. Playwright needs `E2E_BASE_URL`, for example `http://localhost:5173`. The tests mock the API, so the test user values are optional.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server |
| `npm run dev-css` / `npm run build-css` | Watches or builds `css/style.css` from `css/input.css` |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run lint` | Runs ESLint, including the JSDoc rules |
| `npm run unit-test` | Runs the Vitest unit tests |
| `npm run playwright` | Runs the Playwright tests in Chromium and Firefox |

A Husky pre-commit hook runs ESLint and Prettier on the staged files through lint-staged.

## 🌐 Deployment

Netlify runs `npm run build` and publishes `dist/`. `VITE_NOROFF_API_KEY` is set as an environment variable in Netlify, because Vite builds it into the site. The improved site builds from `main`, and the graded site builds from the `innlevert-live` branch, which points to the graded commit (tag `innlevert`).

## ✨ Features

**Required**

- [x] A user with a `@stud.noroff.no` e-mail can register and log in.
- [x] A logged-in user can log out, see their credits and update their avatar.
- [x] A logged-in user can create a listing with a title, a deadline, media and a description.
- [x] A logged-in user can bid on other users' listings and see the bids on a listing.
- [x] A visitor can search and browse listings without logging in.

**🔔 Bells & Whistles 🎵**

- [x] Profile pages with your listings, auctions you have won and your bid history with won, lost, leading and outbid status.
- [x] Edit and delete your own listings.
- [x] Filter by active or ended, sort by newest, ending soon or most bids, and load more 9 at a time.
- [x] Auction cards with time left, a progress bar and the current bid.
- [x] Image gallery with swipe, chevrons, arrow keys, thumbnails on desktop and dots on mobile.
- [x] Quick-bid buttons, toasts and a 404 page.

## 📝 Feedback and improvements

The examiner's feedback was about code quality: how requests, routing, state and styles were written, naming, and that the code was not modular enough. Every point is fixed, in priority order, and the site also got a visual redesign. Each row has the feedback or reason, what I did and a link to the pull request.

| Improvement | Feedback or reason | What I did | PR |
| --- | --- | --- | --- |
| **1.** `Content-Type` only with a body | <sub>"In the api.js file, the "Content-Type" always set. This is not good as it breaks GET requests, breaks future file uploads and violates HTTP semantics."</sub> | <sub>`api.js` only sets the header when the request has a JSON body.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **2.** 404 instead of a redirect | <sub>"In the router.js file, there is a hash routing edge-case loop … it has no matching route so there is an infinite redirect and it's hard to debug. Add a fallback route"</sub> | <sub>The router renders a "Page not found" view for routes that do not exist.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **3.** Respect the browser's font size | <sub>"You're hard coding root font-size e.g `html { font-size: 13px; }` … This breaks user browser font-size preferences and makes rem scaling unpredictable."</sub> | <sub>The root font size is now a percentage, so text scales with the user's browser setting.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **4.** Credit stored with the user | <sub>"In the state.js file, the credit score is stored separately from the user … it can desync. Store the credit score inside the user"</sub> | <sub>`state.js` keeps credit inside the user, and moves old saved data over once.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **5.** `setUser()` without a token | <sub>"There is a silent failure in setUser() e.g `if (!auth.token) return;`. Doing this is not good as bugs fail silently and become hard to debug."</sub> | <sub>`setUser()` and `setCredit()` throw a clear error when there is no token.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **6.** One toast at a time | <sub>"Toast system re-renders entire DOM, e.g `root.innerHTML = ""`. This is inefficient and it breaks animations. Rather use incremental DOM updates."</sub> | <sub>Each toast is its own element, at most three are shown, and the oldest is removed first.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **7.** Minimal base styles | <sub>"Overuse of @apply for semantic elements, e.g. `p { @apply text-sm leading-relaxed text-brand-muted; }`. Keep base styles minimal."</sub> | <sub>The base layer only sets the heading font and line height. Sizes and colours moved to the elements, and screenshots before and after were pixel-identical.</sub> | [#51](https://github.com/stiansame/fed2_SP2_auctionsite/pull/51) |
| **8.** kebab-case naming | <sub>"IDs and classnames are not the same naming convention… recommended kebab-case."</sub> | <sub>All IDs and class names are kebab-case.</sub> | [#51](https://github.com/stiansame/fed2_SP2_auctionsite/pull/51) |
| **9.** Layout out of the router | <sub>"The setView() mixes routing and layout logic. In general, the router should not know DOM structure."</sub> | <sub>`js/layout.js` switches the views and renders the 404 page. The router only matches routes, checks login and calls the page.</sub> | [#53](https://github.com/stiansame/fed2_SP2_auctionsite/pull/53) |
| **10.** Modular pages | <sub>"Not modular." "Some files are quite large e.g listings.js." "massive string templates … Rather split them into small render helpers, DOM builders and reusable components." "The profile.js file is doing to much, it currently does data fetching, transformation, rendering and event wiring."</sub> | <sub>The listing, profile and home pages are split into fetching, pure data functions, render helpers and event wiring. Login and register share one form component. The largest file went from 728 to 297 lines, and duplicated code (avatars, modals, errors, bid sorting, credit badge) became shared components.</sub> | [#53](https://github.com/stiansame/fed2_SP2_auctionsite/pull/53)<br>[#54](https://github.com/stiansame/fed2_SP2_auctionsite/pull/54) |
| **11.** No global DOM queries | <sub>"The ui.js file has global DOM queries everywhere e.g "document.getElementById(…)"."</sub> | <sub>`ui.js` is gone. Functions get the elements they work on, and the shared layout elements are looked up in one place.</sub> | [#53](https://github.com/stiansame/fed2_SP2_auctionsite/pull/53) |
| **12.** Consistent JSDoc | <sub>"JSDocs is used but not consistently."</sub> | <sub>Every exported function has a description, typed parameters and a typed return value. `eslint-plugin-jsdoc` fails the lint if one is missing.</sub> | [#53](https://github.com/stiansame/fed2_SP2_auctionsite/pull/53) |
| **13.** Tests and a working pre-commit hook | <sub>_Not from the feedback._ The tests and the hook were set up but did not run.</sub> | <sub>Unit tests for the state, API, router and helpers, Playwright tests for every page against a mocked API, and a pre-commit hook that runs ESLint and Prettier.</sub> | [#50](https://github.com/stiansame/fed2_SP2_auctionsite/pull/50) |
| **14.** Redesigned cards, filters and listing page | <sub>_Not from the feedback._ The cards did not show how much time was left or where the bidding stood, and the filters were hard to use on a phone.</sub> | <sub>Cards show time left with a colour for urgency, a progress bar, the current bid and whether you are leading. Mobile gets filter pills, and the listing page got a two-column layout with a bid box and quick bids. Lighthouse alt text and heading order warnings are fixed.</sub> | [#52](https://github.com/stiansame/fed2_SP2_auctionsite/pull/52) |
| **15.** Bugs found on the way | <sub>_Not from the feedback._ Splitting the code showed code that did not do what it said.</sub> | <sub>The public profile had a missing closing tag that drew a line across the cards, and the bid card had broken markup. Image URLs from users are now escaped. Going back to the home page no longer adds extra listeners, so one filter change sends one request.</sub> | [#53](https://github.com/stiansame/fed2_SP2_auctionsite/pull/53)<br>[#54](https://github.com/stiansame/fed2_SP2_auctionsite/pull/54) |
| **16.** Image gallery | <sub>_Not from the feedback._ Listings with several images could only be browsed by clicking small thumbnails.</sub> | <sub>A carousel built on CSS scroll-snap: swipe on touch screens, chevrons and arrow keys, thumbnails on desktop and dots with a counter on mobile. It follows the ARIA carousel pattern and respects reduced motion, and the first image loads with high priority.</sub> | [#55](https://github.com/stiansame/fed2_SP2_auctionsite/pull/55) |

## 📊 Measurements

Lighthouse (mobile, median of 5 runs) and WAVE, on the graded site and on the improved site. P = performance, A = accessibility, BP = best practices. Both were measured logged out on 11 December 2026, against the same listing.

| Page | Before: P / A / BP / SEO | Before: WAVE errors | After: P / A / BP / SEO | After: WAVE errors |
| --- | --- | --- | --- | --- |
| Login | 91 / 95 / 100 / 100 | 0 | 91 / 95 / 100 / 100 | 0 |
| Listings | 90 / 100 / 77 / 100 | 0 | 90 / 100 / 77 / 100 | 0 |
| Listing | 90 / 100 / 100 / 100 | 0 | 90 / 100 / 100 / 100 | 0 |

The scores are unchanged, because the improvements are in the code quality, accessibility details and user experience, which these scores do not show. Best practices is 77 on the listings page on both versions, because images that users link from images.pexels.com set third-party cookies. 

## 📚 Credits

- **API:** [Noroff Auction API v2](https://docs.noroff.dev/docs/v2/auction-house/listings).
- **CSS:** [Tailwind CSS](https://tailwindcss.com/) 3.4, MIT License.
- **Fonts:** [Inter](https://fonts.google.com/specimen/Inter) and [Poppins](https://fonts.google.com/specimen/Poppins) from Google Fonts, SIL Open Font License.
- **Build and tests:** [Vite](https://vite.dev/), [Vitest](https://vitest.dev/), [jsdom](https://github.com/jsdom/jsdom) and [Playwright](https://playwright.dev/).
- **Code quality:** [ESLint](https://eslint.org/), [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc), [Prettier](https://prettier.io/), [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/lint-staged/lint-staged).
- **Measurements:** [Google Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) and [WebAIM WAVE](https://wave.webaim.org/).
- **Images:** listing images and avatars are added by the users of the API.

## 🤝 Contributing

Personal school project, so contributions are not wanted. Feel free to clone the repo, but please work in your own branch and do not merge into this one.
