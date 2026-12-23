<div align="center">
  <img src="./docs/banner.svg" alt="Travel Assistant — AI travel planner H5" width="100%" />
</div>

<div align="center">

**Tell it a city, a budget and a few days. Get a costed, hour-by-hour plan — and an AI you can ask follow-up questions.**

[![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Vant](https://img.shields.io/badge/Vant-4-1989fa)](https://vant-ui.github.io/vant/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Axios](https://img.shields.io/badge/Axios-SSE%20stream-5a29e4)](https://axios-http.com/)
[![Backend](https://img.shields.io/badge/Backend-Spring%20Boot-6db33f?logo=springboot&logoColor=white)](#api-surface)
[![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen)](#contributing)

</div>

---

## What is this?

**Travel Assistant H5** is a mobile-first web app that turns three inputs — destination, budget and trip length — into a realistic travel plan: a day-by-day schedule, a budget breakdown, practical tips and warnings, plus a streaming AI chat that answers questions about the trip.

It is the front end of a full-stack project. All planning, saving and conversation logic lives in a Spring Boot API on port `3200`; this repo is the Vue 3 + Vant single-page app that talks to it.

<br />

<div align="center">
  <img src="./docs/features.svg" alt="Key features" width="100%" />
</div>

## Features

- **Budget-aware itineraries** — pick a city, a per-person budget and 1–7 days. The plan is generated with morning / afternoon / evening slots, each with duration, ticket price and transport hints.
- **Transparent costs** — accommodation, food, local transport, tickets and extras are broken down and compared against your budget, so you see "left over" or "over budget" at a glance.
- **Streaming AI chat** — answers arrive token by token over Server-Sent Events and render as they land, with the trip's city passed in as context when you open chat from a plan.
- **Saved trips** — save a plan in one tap, reopen it later, swipe left to delete. Trips are scoped to a lightweight anonymous user id kept in `localStorage`, so no sign-up is needed.
- **Graceful degradation** — if the backend is unreachable, the app falls back to a built-in city list and shows a retry state instead of a blank screen.
- **Mobile-first UI** — Vant 4 components, sticky nav bars, bottom tab bar and a 750 px max-width layout that still looks sane on desktop.

## AI that works without a backend

The hosted build has no server to keep an API key on, so the assistant is **bring-your-own-key**: paste an OpenAI-compatible key in *Profile → AI settings* and the browser talks to the provider directly.

- The key is stored in `localStorage` on your device and is sent only to the endpoint you configure — never to this app.
- The chat streams tokens, supports Stop, and is aborted when you leave the page.
- When you arrive from a plan, the city, budget, days and a day-by-day summary are folded into the system prompt, so answers are about *your* trip.
- **Three tiers, in order:** the Spring Boot backend if it is running → your own model if a key is saved → the built-in demo replies with a visible notice. No tier ever fails silently.
- Errors are turned into readable sentences: a rejected key says so, a 429 says to wait, and a blocked endpoint says the endpoint was unreachable (some providers refuse browser CORS requests).

## Run it as an agent skill

`skill/` packages this planner for AI coding agents (Claude Code, Codex, Cursor — anything that reads `SKILL.md`). No app, no backend, no API key:

```bash
node skill/scripts/plan.mjs --city Chengdu --budget 3000 --days 3
node skill/scripts/plan.mjs --city Shanghai --budget 8000 --days 5 --style premium --weather --json
```

- `skill/SKILL.md` — when to use it, every flag, the full output schema, worked examples
- `skill/data/cities.json` — 12 cities, 144 attractions with coordinates, opening hours, ticket prices and transport lines
- `skill/scripts/plan.mjs` — deterministic planner; `--weather` pulls a live Open-Meteo forecast and moves indoor sights up on rainy days

Same inputs always produce the same plan, the JSON matches the documented schema, and a failed weather call degrades to a plan without weather instead of an error.

## What makes the plan feel real

- **Live forecasts** — every day card carries the real Open-Meteo forecast for that date: condition, high/low, rain probability, sunrise and sunset. Unavailable dates are simply omitted.
- **Opening hours** — a closed-on-Monday museum is never scheduled on a Monday; if a headline attraction is closed during your dates you get a warning instead of a wasted morning.
- **Walking legs** — distance and minutes between consecutive sights, computed from real coordinates, with a transit hint where walking does not make sense.
- **Maps** — every sight and every day route opens in Google Maps from its coordinates.
- **Plan confidence** — a 0-100 chip: base score, up when a live forecast backs the plan and the budget covers a median day, down when the budget is tight or sights had to be swapped for rain.
- **Honest pricing** — tickets are summed from the scheduled sights, shown as CNY estimates, with a visible "checked December 2026" disclaimer.



## Pages

| Route | Page | What it does |
| --- | --- | --- |
| `/` | **Home** | Destination picker (cities loaded from the API), budget input, days input, validation, hot-city shortcuts, entry points to Chat and Profile |
| `/detail` | **Detail** | Loads a plan either from query params (`?city=&budget=&days=`) or a saved trip (`?tripId=`); collapsible day cards, budget table, tips, warnings, Save Trip, Ask AI Assistant |
| `/chat` | **Chat** | Streaming conversation with quick-question tags, typing indicator, disabled input while streaming |
| `/profile` | **Profile** | Anonymous traveller card with trip/day counters, saved trip list, open on tap, swipe-to-delete |

<br />

<div align="center">
  <img src="./docs/flow.svg" alt="Architecture" width="100%" />
</div>

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Vue 3** (`<script setup>`) | Small, fast, composition API |
| UI kit | **Vant 4** | Mobile-native feels: nav bar, tab bar, picker, collapse, swipe cell |
| Build | **Vite 8** | Instant dev server, tiny production bundles |
| Routing | **vue-router 4** (history mode) | Four flat routes, tab bar driven by route name |
| HTTP | **axios** + native `fetch` | axios for JSON calls, `fetch` + `ReadableStream` for SSE |
| Backend | **Spring Boot** on `:3200` | Planning, persistence and the AI calls |

## API surface

All JSON endpoints answer with a unified envelope: `{ success, code, message, data }`.

| Method | Endpoint | Used by |
| --- | --- | --- |
| `GET` | `/api/travel/cities` | Home — destination list |
| `POST` | `/api/travel/recommend` | Detail — build a plan from `{ city, budget, days }` |
| `POST` | `/api/travel/chat` | Chat — SSE stream, `{ message, city }` |
| `GET` | `/api/trips` | Profile — list saved trips |
| `POST` | `/api/trips` | Detail — save a trip |
| `GET` | `/api/trips/{id}` | Detail — reopen a saved trip |
| `DELETE` | `/api/trips/{id}` | Profile — delete a trip |

Every request carries an `X-User-Id` header generated once per browser, which the backend uses to keep users' trips apart.

**Stream format** — the chat endpoint emits newline-delimited `data:` frames:

```text
data: {"type":"chunk","content":"Kuanzhai Alley is "}
data: {"type":"chunk","content":"best in the morning."}
data: {"done":true}
```

[`fetchStream()`](src/utils/api.js) keeps a buffer for partial lines, so a packet that splits mid-JSON never breaks the stream.

## Getting started

```bash
# 1. Backend first (separate repo: travel-backend)
#    It must answer on http://localhost:3200

# 2. Then the front end
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

Production build:

```bash
npm run build             # outputs to dist/
npm run preview           # serve the build locally
```

### Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE` | `http://localhost:3200` | Base URL of the Spring Boot API |

## Project structure

```text
travel-h5/
├── docs/                       # README banners and diagrams (SVG)
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── BudgetTable.vue      # cost breakdown + over/under budget
│   │   ├── ChatBubble.vue       # user / AI message bubble
│   │   └── SpotItem.vue         # one attraction: duration, ticket, transport
│   ├── router/
│   │   └── index.js             # /, /detail, /chat, /profile
│   ├── utils/
│   │   ├── api.js               # all endpoints + SSE stream reader
│   │   └── request.js           # axios instance, anonymous user id
│   ├── views/
│   │   ├── Home.vue
│   │   ├── Detail.vue
│   │   ├── Chat.vue
│   │   └── Profile.vue
│   ├── App.vue                  # router-view + tab bar
│   ├── main.js
│   └── style.css
├── .env.example
├── index.html
└── vite.config.js
```

## Design notes

- **No accounts.** Identity is a random `u-…` string in `localStorage`; it is cheap to build and enough to isolate saved trips. Swap it for real auth when trips need to follow the user across devices.
- **Two ways into Detail.** The page is a single component that either fetches a fresh recommendation or reopens a saved trip — which also means a shared link is just a URL with query params.
- **Validation lives on the client first.** Non-empty city, budget > 0, whole days 1–7 — mirrored by the backend, so bad input never reaches the planner.
- **Streaming over polling.** The chat uses `fetch` with a stream reader rather than `EventSource`, because the endpoint is a `POST` that needs a JSON body.

## Ideas & roadmap

Concrete next steps, roughly in order of value for the effort.

**Product**

1. **Map view** — plot each day's spots on a map with a walking route between them.
2. **Editable plans** — drag a spot to another day, swap one attraction, and recalculate the budget live.
3. **Sliders instead of typing** — budget and day range controls; typing numbers on mobile is the highest-friction step today.
4. **Share a plan** — a public read-only link or a share card image ("3 days in Chengdu, ¥2,700") for WeChat/Instagram.
5. **Offline mode** — PWA service worker caching the app shell and saved trips, so a plan is readable with no signal on the road.
6. **Weather and crowd hints** — attach a short forecast and "best time to go" note to each day.
7. **Group trips** — several travellers, shared budget, per-person split.
8. **In-trip expense tracking** — check off what you actually spent against the estimate.
9. **Multi-city routes** — Chengdu → Chongqing with inter-city transport and time budget.
10. **Photo spot cards** — one reference photo per attraction to make the plan feel real.

**Engineering**

1. **Pinia store** — centralise trip, chat and profile state instead of per-view refs.
2. **TypeScript** — start with the API layer and the plan/`Trip` models; that is where most shape bugs come from.
3. **Tests** — Vitest for `fetchStream` buffer handling and budget math, Playwright for the plan → save → reopen flow.
4. **CI** — GitHub Actions running `npm ci`, `npm run build` and the tests on every PR.
5. **Deploy previews** — Vercel or Netlify per-PR URLs so UI changes can be reviewed on a phone.
6. **Real auth** — replace the anonymous id with OAuth once trips must sync across devices.
7. **Design tokens** — pull colours, radii and spacing into CSS variables; the app currently repeats `#f5f5f5`/`8px` across views.
8. **Clean up `src/style.css`** — it still carries Vite starter styles (`#app` fixed width, template classes) that no view uses.
9. **i18n** — the copy is English-only; `vue-i18n` with `en`/`zh` would open it to the app's actual audience.
10. **Error UX** — a single toast/empty-state pattern for network failures instead of per-view strings.

**Nice-to-have repo polish**

- A `LICENSE` file (MIT is a safe default for a portfolio project).
- Screenshots of the four pages in `docs/` and at the top of this README.
- A short GIF of the streaming chat — it explains the project faster than any paragraph.

## Contributing

Issues and pull requests are welcome. Keep changes focused, run `npm run build` before opening a PR, and match the existing component style (`<script setup>`, scoped styles, Vant components).

## License

Not declared yet — add a `LICENSE` file if you plan to reuse this code.

<div align="center">
  <sub>Built with Vue 3, Vant 4 and a Spring Boot backend.</sub>
</div>
