---
name: travel-planner
description: Build a costed, day-by-day travel itinerary for one Chinese city from a city name plus a total budget in CNY and a trip length of 1-7 days. Use when the user asks for a trip plan, an itinerary, "how much would N days in <city> cost", a budget breakdown for a city trip, or a schedule that should adapt to rain. Output is deterministic and includes per-spot tickets, transport, opening hours and a budget table. Do not use it for booking, flight/train fares, hotel availability, visa or entry rules, cities outside the 12 in data/cities.json, trips longer than 7 days or multi-city routing - answer those directly or ask the user to split the request.
---

# travel-planner

Deterministic trip planner that runs anywhere Node 18+ runs. No app, no backend, no npm install, no API key.

## What it does

Give it a city, a budget and a number of days. It returns a plan with a morning / afternoon / evening block per day, real attractions with coordinates, ticket prices, opening hours and a metro line to reach each one, plus a budget split that never exceeds the stated budget.

- 12 cities, 12 curated attractions each (`data/cities.json`).
- Same arguments always produce the same plan (seeded PRNG, seed = FNV-1a of `city|budget|days|start`).
- Budget is split into accommodation / food / transport / tickets / extras, scaled by style and city costs, and always sums to `<= budget`.
- `--weather` fetches a live 7-day forecast from Open-Meteo and moves indoor attractions into rainy days first. If the network fails, the plan is still produced and the failure is noted.

## Quick start

```bash
# from the folder that contains this SKILL.md
node scripts/plan.mjs --city Chengdu --budget 3000 --days 3

# machine-readable plan for another tool
node scripts/plan.mjs --city "Xi'an" --budget 1800 --days 2 --json

# usage / list of flags
node scripts/plan.mjs --help
```

Exit codes: `0` success, `1` invalid arguments (unknown city, bad budget/day count/style/date). On an unknown city the supported list is printed to stderr.

## Inputs

| Flag | Type | Default | Notes |
| --- | --- | --- | --- |
| `--city` | string, **required** | - | One of: Beijing, Shanghai, Guangzhou, Shenzhen, Chengdu, Hangzhou, Xi'an, Chongqing, Nanjing, Suzhou, Qingdao, Xiamen. Case- and apostrophe-insensitive (`xian` works). Unknown names exit 1 with the supported list. |
| `--budget` | integer CNY, **required** | - | Total per person, must be a whole number above 0. Drives every cost line; the plan is scaled to fit it. |
| `--days` | integer 1-7 | `3` | Length of the trip. Anything outside 1-7 exits 1. |
| `--style` | `budget` \| `comfort` \| `premium` | `comfort` | Multiplies hotel / food / transport expectations (budget ≈ 0.55x hotel, premium ≈ 1.75x hotel). |
| `--start` | ISO `YYYY-MM-DD` | today (local) | First day of the trip. Invalid or impossible dates exit 1. |
| `--weather` | boolean flag | off | Fetches a live forecast. Adds a network round-trip; never fatal. |
| `--json` | boolean flag | off | Prints only the JSON plan on stdout (no headings, no warnings text). |
| `--out <file>` | path | - | Writes the output (text, or JSON when `--json`) to the file as well; the confirmation line goes to stderr, so stdout stays clean. |
| `--help` | boolean flag | - | Prints usage and exits 0. |

## Output

`--json` prints exactly this object (2-space indent, no extra stdout):

```jsonc
{
  "schema_version": "1.0",          // schema revision
  "generator": "travel-planner-skill",
  "data_version": "1.0.0",          // version field from data/cities.json
  "seed": 3549659445,               // FNV-1a of "city|budget|days|start"; same seed => same plan
  "input":  { "city", "budget", "days", "style", "start", "weather" },
  "city":   { "name", "country", "timezone", "currency", "lat", "lon", "tagline", "bestSeason" },
  "budget": {
    "total",                        // what the user asked to spend
    "planned",                      // what the plan costs; always <= total
    "remaining",                    // total - planned
    "currency": "CNY",
    "perDay",                       // round(planned / days)
    "breakdown": { "accommodation", "food", "transport", "tickets", "extras" },
    "verdict",                      // "unrealistic" | "tight" | "comfortable" | "generous"
    "note"                          // one sentence explaining the verdict
  },
  "days": [{
    "day": 1,                       // 1-based
    "date": "2026-04-10",
    "weekday": "Fri",
    "weather": null,                // null without --weather / no forecast for that date
    "slots": { "morning": SLOT, "afternoon": SLOT, "evening": SLOT },
    "totals": { "tickets", "food", "transport", "lodging", "extras", "total" }
  }],
  "totals": { "tickets", "food", "transport", "accommodation", "extras", "planned" },
  "weather": { "requested", "ok", "source": "open-meteo", "note" },
  "warnings": ["..."],              // budget realism, rain, missing forecast, thin day
  "agent_hints": ["..."]            // 2-4 next actions for the calling agent
}
```

`SLOT` is one shape for every slot, so you never branch on nulls:

```jsonc
{
  "kind": "spot",                   // "spot" | "free" | "dining"
  "name": "Giant Panda Breeding Research Base",
  "area": "Chenghua",
  "lat": 30.733, "lon": 104.145,    // null for free/dining blocks
  "durationHours": 3,
  "ticket": 55,                     // CNY per person, 0 for free
  "transport": "Metro Line 3 to Panda Avenue, exit B, then bus 408",
  "hours": "07:30-18:00",
  "indoor": false,
  "tags": ["panda", "wildlife", "morning"],
  "note": "Be inside at opening: the cubs are active for about two hours, then they sleep.",
  "weather_swapped": false          // true when rain pushed this indoor pick up the list
}
```

Day `weather` (when present): `date, code, condition, tempMax, tempMin, precipProbability, sunrise, sunset` (temperatures in °C, probability in %).

Consistency guarantees to rely on: `sum(budget.breakdown) == budget.planned`, `sum(days[].totals.total) == budget.planned`, `budget.breakdown.tickets == sum of every slot.ticket`, and no attraction name appears twice.

The default text output prints the same information as a readable plan: a header, one block per day (weather line, three slots, day total), a budget table, warnings and next steps.

## How the plan is built

**Budget split.** Costs start from the city's `avgHotelPerNight`, `avgDailyFood` and `localTransportPerDay`, multiplied by the style factors. Tickets are not an estimate: they are the exact sum of the chosen attractions. The ticket line is kept near its share of the budget (14% budget, 20% comfort, 28% premium) by preferring free and cheap attractions while choosing. Then:

1. `available = budget - tickets`.
2. `scale = clamp(available / (accommodation + food + transport + extras), 0, 1)`, extras starting at 4-12% of the rest.
3. Each line is `floor`ed to a tidy figure and multiplied by `scale`, so the sum can never pass `budget`.

The verdict compares the budget with the cheapest workable version of the same trip (`unrealistic` below it, `tight` below 1.45x, `generous` when more than 20% is left unspent). A style that does not fit the budget is scaled down and called out in `warnings`.

**Slot ordering.** Each day is filled morning → afternoon → evening. Morning prefers long anchors and day trips, afternoon prefers museums, gardens, markets and walks, evening prefers short night/market/food spots. A full-day excursion (5 h+, `daytrip` tag) owns its whole day and is allowed once per trip; the afternoon becomes a free block. When a city has fewer attractions than `days x 3`, sights are spread evenly (12 spots over 7 days = two anchors on the first five days, one after) and the remaining blocks become honest `free` / `dining` entries instead of a repeated attraction.

**Weather handling.** With `--weather`, one request per run:

```
https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7
```

Forecast days are matched to the trip by date. A day counts as rainy when `precipitation_probability_max >= 55` or the WMO code is rain/showers/thunderstorm; indoor attractions then gain a large score bonus and non-indoor ones a penalty, so indoor options are used up early on wet days. If the request times out (9 s), returns non-200 or malformed JSON, the run continues with `weather.ok = false`, `weather.note` explaining why, and a warning. A `--start` beyond the forecast window is reported the same way for the affected days.

## Examples

**1. Normal city break**

```bash
node scripts/plan.mjs --city Chengdu --budget 3000 --days 3
```

```
Budget ¥3,000 · planned ¥1,535 · unspent ¥1,465 · generous

DAY 1  2026-12-23 Wed
  morning   Qingcheng Mountain (6 h, ¥80)
  afternoon Flexible afternoon (3 h, free)   Back from the day trip in the late afternoon…
  evening   Dinner in Chengdu (2 h, meal)
  total     ¥657
DAY 2  … Giant Panda Breeding Research Base (3 h, ¥55) / Du Fu Thatched Cottage / Jiuyanqiao Bar Street
Accommodation ¥760 · Food ¥390 · Local transport ¥90 · Tickets ¥185 · Extras ¥110 = ¥1,535
```

**2. Premium week with live weather**

```bash
node scripts/plan.mjs --city Shanghai --budget 8000 --days 5 --style premium --weather
```

```
DAY 1  2026-12-23 Wed   Light drizzle, 7-11°C, 94% rain
  morning   Jing'an Temple (1 h, ¥50) · indoor
  afternoon West Bund Museums (2.5 h, ¥0) · indoor
  evening   Shanghai Tower Observation Deck (1.5 h, ¥180) · indoor
…
WEATHER  live — Live forecast from Open-Meteo, no API key required.
WARNINGS ! Rain likely on day 1, day 2, day 3: indoor sights were moved up those days.
```

**3. JSON for a downstream agent, tight two-day trip**

```bash
node scripts/plan.mjs --city "Xi'an" --budget 1800 --days 2 --json --start 2026-04-10 \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const p=JSON.parse(s);console.log(p.budget.planned,p.budget.verdict,p.days[0].slots.morning.name)})"
# 972 generous Mount Huashan
```

## Data and freshness

| Static (in `data/cities.json`, editing is expected) | Live (only with `--weather`) |
| --- | --- |
| City coordinates, timezone, currency, best season | 7-day forecast: condition, min/max °C, rain probability, sunrise/sunset |

- **All prices are planning estimates in CNY per person**, not quotes and not live. Tickets are adult walk-up prices and ignore seasonal pricing, student/senior discounts, online-only discounts and holiday surcharges. Hotel and food figures are typical mid-range levels, adjusted by `--style`.
- Opening hours, "closed Mon" notices and metro lines come from the same static file and drift over time; treat them as reminders to check, not as truth.
- Weather is the only live field. Without `--weather` the run is fully offline and reproducible forever.
- Nothing about availability is live: no hotel rooms, no ticket inventory, no closures.

## Limitations

- 12 cities only; a city outside the list fails fast rather than inventing attractions.
- 1-7 days. Longer trips should be split into two runs with different `--start` dates.
- One city per run; no multi-city routing, no intercity transport, no flights or trains in the budget.
- Day trips are planned by travel time only - no timetable, so verify the last bus or train back.
- No restaurant-level picks; food is a per-day allowance plus an area to eat in.
- `--weather` has no caching and no retries; repeated runs in one session should reuse the first result.
- Determinism means the same input gives the same plan. It does not mean the plan is optimal - it is a defensible, reproducible itinerary.

## Extending

Add a city by appending an object to the `cities` array in `data/cities.json`, then raise `version`. All fields are required; `spots` needs 8-12 entries so a 7-day trip still has anchors (one spot shown here, add the rest).

```json
{
  "name": "Guilin", "country": "China", "timezone": "Asia/Shanghai", "currency": "CNY",
  "lat": 25.2736, "lon": 110.2900,
  "tagline": "Karst peaks and a river you can float down.",
  "bestSeason": "Apr-Jun and Sep-Oct",
  "avgDailyFood": 120, "avgHotelPerNight": 320, "localTransportPerDay": 25,
  "spots": [
    {
      "name": "Reed Flute Cave", "area": "Xiufeng", "lat": 25.3000, "lon": 110.2610,
      "durationHours": 1.5, "ticket": 90,
      "transport": "Bus 3 from the city centre to Ludi Yan",
      "hours": "08:00-17:30", "indoor": true,
      "tags": ["cave", "geology", "family"],
      "note": "Lit limestone chambers; go before 10:00 to walk them without a crowd."
    }
  ]
}
```

Rules the planner relies on: 2-4 lowercase tags per spot (the slot scheduler reads `morning`, `daytrip`, `night`, `food`, `museum`, `garden`, `view`, `walk`), `indoor` must be honest because rain scheduling trusts it, `ticket: 0` for free sights, and `durationHours` of 5+ marks a full-day excursion. Nothing else needs editing - no registry, no build step.

To change pricing assumptions, edit `STYLES` at the top of `scripts/plan.mjs` (hotel/food/transport factors, ticket share, extras rate) and the thresholds in the verdict block.
