#!/usr/bin/env node
/**
 * travel-planner — deterministic, dependency-free trip planner.
 *
 * Turns (city, budget, days) into a costed day-by-day itinerary.
 * Node 18+. No network unless --weather is passed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(HERE, '..', 'data', 'cities.json');
const SCHEMA_VERSION = '1.0';
const GENERATOR = 'travel-planner-skill';

const STYLES = {
  budget: { label: 'budget', hotelFactor: 0.55, foodFactor: 0.7, transportFactor: 0.8, ticketShare: 0.14, extrasRate: 0.04 },
  comfort: { label: 'comfort', hotelFactor: 1.0, foodFactor: 1.0, transportFactor: 1.0, ticketShare: 0.2, extrasRate: 0.08 },
  premium: { label: 'premium', hotelFactor: 1.75, foodFactor: 1.6, transportFactor: 1.4, ticketShare: 0.28, extrasRate: 0.12 }
};

const SLOT_PREFS = {
  morning: ['morning', 'daytrip', 'hiking', 'wildlife', 'unesco', 'palace', 'temple', 'park', 'museum', 'history', 'garden'],
  afternoon: ['museum', 'garden', 'art', 'watertown', 'market', 'walk', 'view', 'architecture', 'shopping', 'village', 'temple'],
  evening: ['night', 'food', 'bar', 'show', 'cruise', 'view', 'market', 'cafe', 'river', 'walk']
};

const NIGHT_TAGS = ['night', 'food', 'bar', 'show', 'cruise'];

const WMO = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  56: 'Freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  77: 'Snow grains', 80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail'
};
const RAINY_CODES = new Set([51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);
const RAIN_THRESHOLD = 55;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------------------------------------------------------------- utilities

const fmt = (n) => `¥${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
const floorMoney = (v) => {
  const x = Math.max(0, v);
  return x >= 100 ? Math.floor(x / 10) * 10 : Math.floor(x);
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** FNV-1a over the plan's identity. Same seed => same plan. */
function fnv1a(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** mulberry32 — small, fast, fully deterministic. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffle = (list, rng) => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Split an integer total across n buckets; the remainder goes to the first buckets. */
function distribute(total, n) {
  const base = Math.floor(total / n);
  const rem = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < rem ? 1 : 0));
}

function toDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date;
}

const isoDate = (date) => date.toISOString().slice(0, 10);
const addDays = (date, n) => new Date(date.getTime() + n * 86400000);
const todayIso = () => {
  const now = new Date();
  return isoDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
};

// ---------------------------------------------------------------- CLI

const HELP = `travel-planner — build a costed day-by-day itinerary from a city, a budget and a number of days.

Usage
  node plan.mjs --city <name> --budget <cny> [options]

Required
  --city <name>        One of the supported cities (see below). Case-insensitive.
  --budget <cny>       Total trip budget per person, in CNY. Whole number above 0.

Options
  --days <1-7>         Number of days. Default 3.
  --style <style>      budget | comfort | premium. Default comfort.
  --start <YYYY-MM-DD> First day of the trip. Default today.
  --weather            Fetch a live 7-day forecast from Open-Meteo and reschedule
                       rainy days around indoor sights. Optional; fails soft.
  --json               Print strict JSON (the full plan) and nothing else.
  --out <file>         Also write the output (text, or JSON with --json) to <file>.
  --help               Show this message.

Examples
  node plan.mjs --city Chengdu --budget 3000 --days 3
  node plan.mjs --city Shanghai --budget 8000 --days 5 --style premium --weather
  node plan.mjs --city Xi'an --budget 1800 --days 2 --json

Notes
  Prices are planning estimates in CNY per person, not quotes. Same arguments always
  produce the same plan. Exit code 1 means the arguments were invalid.
`;

function parseArgs(argv) {
  const opts = { city: null, budget: null, days: 3, style: 'comfort', start: todayIso(), weather: false, json: false, out: null, help: false };
  const errors = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const takeValue = () => {
      if (i + 1 >= argv.length) {
        errors.push(`${arg} needs a value.`);
        return null;
      }
      i += 1;
      return argv[i];
    };
    switch (arg) {
      case '--city': opts.city = takeValue(); break;
      case '--budget': opts.budget = takeValue(); break;
      case '--days': opts.days = takeValue(); break;
      case '--style': opts.style = takeValue(); break;
      case '--start': opts.start = takeValue(); break;
      case '--out': opts.out = takeValue(); break;
      case '--weather': opts.weather = true; break;
      case '--json': opts.json = true; break;
      case '--help': case '-h': opts.help = true; break;
      default:
        errors.push(`Unknown option: ${arg}`);
    }
  }
  return { opts, errors };
}

// ---------------------------------------------------------------- data

function loadCities() {
  let raw;
  try {
    raw = readFileSync(DATA_FILE, 'utf8');
  } catch (err) {
    throw new Error(`Cannot read ${DATA_FILE}: ${err.message}`);
  }
  const parsed = JSON.parse(raw);
  return { cities: parsed.cities, version: parsed.version, updated: parsed.updated, priceNote: parsed.price_note };
}

const normalise = (s) => String(s).toLowerCase().replace(/['’\s-]/g, '');

function findCity(cities, name) {
  const key = normalise(name);
  return cities.find((c) => normalise(c.name) === key) || null;
}

// ---------------------------------------------------------------- weather

async function fetchWeather(city, startDate, days) {
  const result = { requested: true, ok: false, source: 'open-meteo', note: '', byDate: {} };
  if (typeof fetch !== 'function') {
    result.note = 'This Node build has no global fetch; planning continued without weather.';
    return result;
  }
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${city.lat}&longitude=${city.lon}` +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset' +
    '&timezone=auto&forecast_days=7';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'user-agent': `${GENERATOR}/${SCHEMA_VERSION}` } });
    if (!res.ok) {
      result.note = `Open-Meteo answered ${res.status}; planning continued without weather.`;
      return result;
    }
    const body = await res.json();
    const daily = body && body.daily;
    if (!daily || !Array.isArray(daily.time)) {
      result.note = 'Open-Meteo returned no daily block; planning continued without weather.';
      return result;
    }
    const codes = daily.weather_code || [];
    for (let i = 0; i < daily.time.length; i += 1) {
      const code = Number(codes[i]);
      const precip = Number(daily.precipitation_probability_max?.[i] ?? 0);
      result.byDate[daily.time[i]] = {
        date: daily.time[i],
        code,
        condition: WMO[code] || `Weather code ${code}`,
        tempMax: Math.round(Number(daily.temperature_2m_max?.[i] ?? 0)),
        tempMin: Math.round(Number(daily.temperature_2m_min?.[i] ?? 0)),
        precipProbability: Number.isFinite(precip) ? Math.round(precip) : 0,
        sunrise: daily.sunrise?.[i] || null,
        sunset: daily.sunset?.[i] || null
      };
    }
    result.ok = true;

    const wanted = Array.from({ length: days }, (_, i) => isoDate(addDays(startDate, i)));
    const missing = wanted.filter((d) => !result.byDate[d]);
    if (missing.length) {
      const last = Object.keys(result.byDate).sort().pop();
      result.note = `Forecast covers ${Object.keys(result.byDate).sort()[0]} to ${last}; no data for ${missing.length} of ${days} day(s), which are planned without weather.`;
    } else {
      result.note = 'Live forecast from Open-Meteo, no API key required.';
    }
    return result;
  } catch (err) {
    result.note = `Weather request failed (${err.name === 'AbortError' ? 'timeout' : err.message}); planning continued without weather.`;
    return result;
  } finally {
    clearTimeout(timer);
  }
}

const isRainy = (w) => Boolean(w) && (w.precipProbability >= RAIN_THRESHOLD || RAINY_CODES.has(w.code));

// ---------------------------------------------------------------- planning

function slotScore(spot, slot) {
  const prefs = SLOT_PREFS[slot];
  let score = 0;
  prefs.forEach((tag, i) => {
    if (spot.tags.includes(tag)) score += prefs.length - i;
  });
  if (slot === 'evening') {
    if (spot.durationHours <= 2) score += 4;
    if (spot.tags.includes('daytrip') || spot.durationHours >= 4) score -= 14;
  }
  if (slot === 'morning' && spot.durationHours >= 3) score += 2;
  return score;
}

const hasNightTag = (spot) => spot.tags.some((t) => NIGHT_TAGS.includes(t));
const isLongTrip = (spot) => spot.durationHours >= 5 || spot.tags.includes('daytrip');

/** How many sights each day gets: spread the pool, never more than 3 per day. */
function allocateSlots(spotCount, days) {
  const base = Math.floor(spotCount / days);
  const rem = spotCount % days;
  return Array.from({ length: days }, (_, i) => clamp(base + (i < rem ? 1 : 0), 0, 3));
}

function freeBlock(city, slot, reason) {
  return {
    kind: 'free',
    name: slot === 'afternoon' ? 'Flexible afternoon' : 'Flexible block',
    area: city.name,
    lat: null,
    lon: null,
    durationHours: slot === 'afternoon' ? 3 : 2,
    ticket: 0,
    transport: 'Stay local — walk or metro',
    hours: 'Flexible',
    indoor: true,
    tags: ['free-time'],
    note: reason
  };
}

function diningBlock(city, area, style) {
  const estimate = Math.round((city.avgDailyFood * STYLES[style].foodFactor) / 2);
  return {
    kind: 'dining',
    name: `Dinner in ${area}`,
    area,
    lat: null,
    lon: null,
    durationHours: 2,
    ticket: 0,
    transport: 'Walk or metro from your last stop',
    hours: '17:30-22:00',
    indoor: true,
    tags: ['food', 'evening'],
    note: `Plan about ${fmt(estimate)} for a sit-down dinner; street stalls and canteens cost half that.`
  };
}

function plan(city, opts, weatherInfo, seed) {
  const style = STYLES[opts.style];
  const rng = mulberry32(seed);
  const startDate = toDate(opts.start);
  const dates = Array.from({ length: opts.days }, (_, i) => isoDate(addDays(startDate, i)));

  const order = shuffle(city.spots, rng);
  const usedNames = new Set();
  const perDayCounts = allocateSlots(order.length, opts.days);
  const days = [];
  const ticketCap = Math.max(0, Math.floor(opts.budget * style.ticketShare));
  let spentTickets = 0;
  let excursionUsed = false;

  for (let d = 0; d < opts.days; d += 1) {
    const date = dates[d];
    const weather = weatherInfo.byDate[date] || null;
    const rainy = isRainy(weather);
    const budgetForDay = Math.max(1, Math.min(3, perDayCounts[d]));

    const pick = (slot) => {
      let best = null;
      let bestScore = -Infinity;
      for (const spot of order) {
        if (usedNames.has(spot.name)) continue;
        let score = slotScore(spot, slot);
        if (rainy && spot.indoor) score += 8;
        if (rainy && !spot.indoor) score -= 2;
        // One full-day excursion per trip: later ones score far lower so they stay out of the plan.
        if (isLongTrip(spot) && excursionUsed) score -= 40;
        // Keep the ticket line inside its share of the budget while choosing, not after.
        if (spentTickets + spot.ticket > ticketCap) score -= 50;
        if (score > bestScore) {
          bestScore = score;
          best = spot;
        }
      }
      if (best) {
        usedNames.add(best.name);
        spentTickets += best.ticket;
      }
      return best;
    };

    const nightCandidate = order.some((s) => !usedNames.has(s.name) && hasNightTag(s));
    let planSlots;
    if (budgetForDay >= 3) planSlots = ['morning', 'afternoon', 'evening'];
    else if (budgetForDay === 2) planSlots = nightCandidate && d % 2 === 1 ? ['morning', 'evening'] : ['morning', 'afternoon'];
    else planSlots = ['morning'];

    const slots = {
      morning: freeBlock(city, 'morning', 'Sleep in, or start with a walk around the neighbourhood.'),
      afternoon: freeBlock(city, 'afternoon', 'Keep this block open for a side trip, a museum you find on the way, or rest.'),
      evening: diningBlock(city, city.name, opts.style)
    };

    let anchorArea = city.name;
    let dayExcursion = false;
    for (const slot of ['morning', 'afternoon', 'evening']) {
      if (!planSlots.includes(slot)) continue;
      if (dayExcursion) continue; // a full-day excursion owns the whole day
      const spot = pick(slot);
      if (!spot) continue;
      if (slot === 'morning' && isLongTrip(spot)) {
        dayExcursion = true;
        excursionUsed = true;
      }
      if (slot === 'afternoon') anchorArea = spot.area;
      slots[slot] = {
        kind: 'spot',
        name: spot.name,
        area: spot.area,
        lat: spot.lat,
        lon: spot.lon,
        durationHours: spot.durationHours,
        ticket: spot.ticket,
        transport: spot.transport,
        hours: spot.hours,
        indoor: spot.indoor,
        tags: spot.tags.slice(),
        note: spot.note,
        weather_swapped: rainy && spot.indoor
      };
    }
    if (dayExcursion) {
      slots.afternoon = freeBlock(city, 'afternoon', 'Back from the day trip in the late afternoon: rest, or an easy walk close to the hotel.');
    }
    if (!planSlots.includes('evening') || slots.evening.kind !== 'spot') {
      slots.evening = diningBlock(city, anchorArea, opts.style);
    }

    days.push({ day: d + 1, date, weekday: WEEKDAYS[addDays(startDate, d).getUTCDay()], weather, slots });
  }

  // ---- tickets: exact sum of what each day visits, trimmed to a sane share of the budget
  const ticketTotal = () => days.reduce((sum, day) => sum + ['morning', 'afternoon', 'evening']
    .reduce((s, key) => s + (day.slots[key].kind === 'spot' ? day.slots[key].ticket : 0), 0), 0);
  let guard = 0;
  const hardTicketCap = Math.max(ticketCap, Math.floor(opts.budget * 0.45));
  while (ticketTotal() > hardTicketCap && guard < 60) {
    guard += 1;
    let target = null;
    for (const day of days) {
      for (const key of ['evening', 'afternoon', 'morning']) {
        const slot = day.slots[key];
        if (slot.kind !== 'spot' || slot.ticket === 0) continue;
        if (!target || slot.ticket > target.slot.ticket) target = { day, key, slot };
      }
    }
    if (!target) break;
    const wasLongTrip = isLongTrip(target.slot);
    // Replace with the cheapest unused spot for that slot, or fall back to a free block.
    let replacement = null;
    let bestScore = -Infinity;
    for (const spot of order) {
      if (usedNames.has(spot.name)) continue;
      if (spot.ticket >= target.slot.ticket) continue;
      const score = slotScore(spot, target.key) + (target.day.weather && isRainy(target.day.weather) && spot.indoor ? 8 : 0);
      if (score > bestScore) {
        bestScore = score;
        replacement = spot;
      }
    }
    if (replacement) {
      usedNames.add(replacement.name);
      target.day.slots[target.key] = {
        kind: 'spot',
        name: replacement.name,
        area: replacement.area,
        lat: replacement.lat,
        lon: replacement.lon,
        durationHours: replacement.durationHours,
        ticket: replacement.ticket,
        transport: replacement.transport,
        hours: replacement.hours,
        indoor: replacement.indoor,
        tags: replacement.tags.slice(),
        note: replacement.note,
        weather_swapped: Boolean(target.day.weather && isRainy(target.day.weather) && replacement.indoor)
      };
    } else {
      target.day.slots[target.key] = freeBlock(city, target.key, 'Dropped a paid ticket to stay inside the budget.');
    }
    // A trimmed day trip no longer fills the day, so the afternoon goes back to a normal free block.
    if (wasLongTrip && target.key === 'morning') {
      target.day.slots.afternoon = freeBlock(city, 'afternoon', 'Keep this block open for a side trip, a museum you find on the way, or rest.');
    }
  }

  const tickets = ticketTotal();
  const nights = Math.max(0, opts.days - 1);
  const need = {
    accommodation: city.avgHotelPerNight * style.hotelFactor * nights,
    food: city.avgDailyFood * style.foodFactor * opts.days,
    transport: city.localTransportPerDay * style.transportFactor * opts.days
  };
  need.extras = (need.accommodation + need.food + need.transport + tickets) * style.extrasRate;
  const discretionaryNeed = need.accommodation + need.food + need.transport + need.extras;
  const available = opts.budget - tickets;
  const scale = discretionaryNeed > 0 ? clamp(available / discretionaryNeed, 0, 1) : 1;

  const breakdown = {
    accommodation: floorMoney(need.accommodation * scale),
    food: floorMoney(need.food * scale),
    transport: floorMoney(need.transport * scale),
    tickets,
    extras: floorMoney(need.extras * scale)
  };
  const planned = breakdown.accommodation + breakdown.food + breakdown.transport + breakdown.tickets + breakdown.extras;
  const remaining = opts.budget - planned;

  // What the same trip costs at the cheapest workable level, and what the chosen style would cost.
  const floorCost = tickets + nights * city.avgHotelPerNight * 0.4 + opts.days * (city.avgDailyFood * 0.5 + city.localTransportPerDay * 0.5);
  const styleCost = Math.round(tickets + discretionaryNeed);
  const verdict = opts.budget < floorCost
    ? 'unrealistic'
    : opts.budget < floorCost * 1.45
      ? 'tight'
      : remaining > opts.budget * 0.2
        ? 'generous'
        : 'comfortable';

  // ---- per-day money, distributed so the day totals add up to the plan total
  const foodPerDay = distribute(breakdown.food, opts.days);
  const transportPerDay = distribute(breakdown.transport, opts.days);
  const extrasPerDay = distribute(breakdown.extras, opts.days);
  const lodgingPerNight = nights > 0 ? distribute(breakdown.accommodation, nights) : [];
  for (let i = 0; i < days.length; i += 1) {
    const ticketDay = ['morning', 'afternoon', 'evening'].reduce((s, k) => s + (days[i].slots[k].kind === 'spot' ? days[i].slots[k].ticket : 0), 0);
    const lodging = i < nights ? lodgingPerNight[i] : 0;
    days[i].totals = {
      tickets: ticketDay,
      food: foodPerDay[i],
      transport: transportPerDay[i],
      lodging,
      extras: extrasPerDay[i],
      total: ticketDay + foodPerDay[i] + transportPerDay[i] + lodging + extrasPerDay[i]
    };
  }

  // ---- warnings
  const warnings = [];
  const perDay = opts.budget / opts.days;
  if (verdict === 'unrealistic') {
    warnings.push(`${fmt(opts.budget)} for ${opts.days} day${opts.days > 1 ? 's' : ''} in ${city.name} is ${fmt(Math.round(perDay))} a day — below the workable floor of about ${fmt(Math.round(floorCost))}. Expect dorm beds, supermarket meals and free sights only.`);
  } else if (verdict === 'tight') {
    warnings.push(`${fmt(opts.budget)} for ${opts.days} day${opts.days > 1 ? 's' : ''} in ${city.name} is about ${fmt(Math.round(perDay))} a day, near the cheap end: guesthouse rooms, metro rather than taxis, street food.`);
  }
  if (scale < 0.85 && verdict !== 'unrealistic') {
    warnings.push(`A ${opts.style} plan for this trip costs about ${fmt(styleCost)}, so every line was scaled by ${Math.round((1 - scale) * 100)}% to stay inside ${fmt(opts.budget)}.`);
  }
  if (verdict === 'generous') {
    warnings.push(`${fmt(remaining)} of the budget is unspent — add a day trip, upgrade the hotel, or add a day.`);
  }
  if (nights === 0) warnings.push('A one-day plan has no overnight stay, so the accommodation line is ¥0.');
  if (opts.days * 2 > city.spots.length) {
    warnings.push(`${city.name} has ${city.spots.length} catalogued sights for ${opts.days} days, so some days get one anchor sight plus free time rather than three.`);
  }
  if (weatherInfo.requested && !weatherInfo.ok) warnings.push(weatherInfo.note);
  if (weatherInfo.requested && weatherInfo.ok && weatherInfo.note && /no data/.test(weatherInfo.note)) warnings.push(weatherInfo.note);
  const wetDays = days.filter((d) => isRainy(d.weather)).map((d) => `day ${d.day}`);
  if (wetDays.length) warnings.push(`Rain likely on ${wetDays.join(', ')}: indoor sights were moved up those days. Carry a shell jacket.`);

  // ---- agent hints
  const agentHints = [];
  agentHints.push(`Confirm the exact dates with the traveller before booking anything; this plan starts ${opts.start}.`);
  if (verdict === 'unrealistic' || verdict === 'tight') agentHints.push(`Ask whether ${fmt(opts.budget)} is fixed — ${city.name} needs roughly ${fmt(Math.round(floorCost))} for ${opts.days} day(s) at the cheapest workable level.`);
  else agentHints.push(`Book the timed tickets first (${days[0].slots.morning.kind === 'spot' ? days[0].slots.morning.name : 'main sights'} and any museum slot) — walk-up queues are the main time sink.`);
  if (wetDays.length) agentHints.push('Re-check the forecast 48 hours out and move outdoor blocks if the rain chances rise.');
  if (verdict === 'generous') agentHints.push('Offer one upgrade: a higher hotel tier or a paid day trip, still inside the unspent amount.');
  agentHints.push(`Prices are estimate-level (${fmt(breakdown.accommodation)} lodging, ${fmt(breakdown.food)} food); tell the traveller they are planning figures, not quotes.`);

  return {
    schema_version: SCHEMA_VERSION,
    generator: GENERATOR,
    data_version: city.__dataVersion || null,
    seed,
    input: {
      city: city.name,
      budget: opts.budget,
      days: opts.days,
      style: opts.style,
      start: opts.start,
      weather: Boolean(opts.weather)
    },
    city: {
      name: city.name,
      country: city.country,
      timezone: city.timezone,
      currency: city.currency,
      lat: city.lat,
      lon: city.lon,
      tagline: city.tagline,
      bestSeason: city.bestSeason
    },
    budget: {
      total: opts.budget,
      planned,
      remaining,
      currency: 'CNY',
      perDay: Math.round(planned / opts.days),
      breakdown,
      verdict,
      note: verdict === 'unrealistic'
        ? 'Below the workable floor for this city and length of stay.'
        : verdict === 'tight'
          ? 'Scaled down towards guesthouse and street-food prices.'
          : verdict === 'generous'
            ? 'Costed at normal prices; a large part of the budget is left over.'
            : 'Costed at normal prices for the chosen style and city.'
    },
    days: days.map((d) => ({
      day: d.day,
      date: d.date,
      weekday: d.weekday,
      weather: d.weather,
      slots: {
        morning: d.slots.morning,
        afternoon: d.slots.afternoon,
        evening: d.slots.evening
      },
      totals: d.totals
    })),
    totals: {
      tickets: breakdown.tickets,
      food: breakdown.food,
      transport: breakdown.transport,
      accommodation: breakdown.accommodation,
      extras: breakdown.extras,
      planned
    },
    weather: {
      requested: weatherInfo.requested,
      ok: weatherInfo.ok,
      source: weatherInfo.source,
      note: weatherInfo.requested ? weatherInfo.note : 'Not requested; run with --weather for a live forecast.'
    },
    warnings,
    agent_hints: agentHints.slice(0, 4)
  };
}

// ---------------------------------------------------------------- text output

function renderText(result) {
  const lines = [];
  const rule = '─'.repeat(64);
  const c = result.city;
  lines.push('');
  lines.push(`  ${c.name.toUpperCase()}, ${c.country}  ·  ${c.tagline}`);
  lines.push(`  ${result.input.days} day(s) from ${result.input.start}  ·  ${result.input.style} style  ·  ${c.timezone}`);
  lines.push(`  ${rule}`);
  lines.push(`  Budget ${fmt(result.budget.total)}  ·  planned ${fmt(result.budget.planned)}  ·  ${result.budget.remaining >= 0 ? 'unspent' : 'over'} ${fmt(Math.abs(result.budget.remaining))}  ·  ${result.budget.verdict}`);
  lines.push('');

  for (const day of result.days) {
    let head = `  DAY ${day.day}  ${day.date} ${day.weekday}`;
    if (day.weather) {
      head += `   ${day.weather.condition}, ${day.weather.tempMin}-${day.weather.tempMax}°C, ${day.weather.precipProbability}% rain`;
    }
    lines.push(head);
    for (const key of ['morning', 'afternoon', 'evening']) {
      const slot = day.slots[key];
      const label = `${key.padEnd(9)} `;
      const price = slot.kind === 'spot' ? fmt(slot.ticket) : slot.kind === 'dining' ? 'meal' : 'free';
      lines.push(`    ${label}${slot.name}  (${slot.durationHours} h, ${price})`);
      lines.push(`    ${' '.repeat(label.length)}${slot.transport}`);
      lines.push(`    ${' '.repeat(label.length)}${slot.hours}${slot.indoor ? '  · indoor' : ''}`);
      if (slot.note) lines.push(`    ${' '.repeat(label.length)}${slot.note}`);
    }
    lines.push(`    ${'total'.padEnd(9)} ${fmt(day.totals.total)}  (tickets ${fmt(day.totals.tickets)}, food ${fmt(day.totals.food)}, transport ${fmt(day.totals.transport)}, lodging ${fmt(day.totals.lodging)}, extras ${fmt(day.totals.extras)})`);
    lines.push('');
  }

  lines.push(`  ${rule}`);
  lines.push('  BUDGET');
  const rows = [
    ['Accommodation', result.budget.breakdown.accommodation],
    ['Food', result.budget.breakdown.food],
    ['Local transport', result.budget.breakdown.transport],
    ['Tickets', result.budget.breakdown.tickets],
    ['Extras', result.budget.breakdown.extras]
  ];
  for (const [name, value] of rows) lines.push(`    ${name.padEnd(18)}${fmt(value).padStart(10)}`);
  lines.push(`    ${'PLANNED'.padEnd(18)}${fmt(result.budget.planned).padStart(10)}`);
  lines.push(`    ${'YOUR BUDGET'.padEnd(18)}${fmt(result.budget.total).padStart(10)}`);
  lines.push(`    ${'LEFT'.padEnd(18)}${fmt(result.budget.remaining).padStart(10)}`);
  lines.push('');

  if (result.weather.requested) {
    lines.push(`  WEATHER  ${result.weather.ok ? 'live' : 'unavailable'} — ${result.weather.note}`);
    lines.push('');
  }
  if (result.warnings.length) {
    lines.push('  WARNINGS');
    for (const w of result.warnings) lines.push(`    ! ${w}`);
    lines.push('');
  }
  lines.push('  NEXT STEPS');
  for (const h of result.agent_hints) lines.push(`    → ${h}`);
  lines.push('');
  return lines.join('\n');
}

// ---------------------------------------------------------------- main

async function main() {
  const { opts, errors } = parseArgs(process.argv.slice(2));

  if (opts.help) {
    process.stdout.write(HELP);
    return 0;
  }

  let data;
  try {
    data = loadCities();
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    return 1;
  }

  if (!opts.city) {
    process.stderr.write(`Missing --city. Supported cities: ${data.cities.map((c) => c.name).join(', ')}\n`);
    return 1;
  }
  const city = findCity(data.cities, opts.city);
  if (!city) {
    process.stderr.write(`Unknown city "${opts.city}".\nSupported cities: ${data.cities.map((c) => c.name).join(', ')}\n`);
    return 1;
  }

  const budget = Number(opts.budget);
  if (opts.budget === null || String(opts.budget).trim() === '' || !Number.isFinite(budget) || budget <= 0) {
    process.stderr.write(`Invalid --budget "${opts.budget ?? ''}". Give a whole number of CNY above 0, e.g. --budget 3000.\n`);
    return 1;
  }
  if (!Number.isInteger(budget)) {
    process.stderr.write(`Invalid --budget "${opts.budget}". Budget must be a whole number of CNY.\n`);
    return 1;
  }

  const days = Number(opts.days);
  if (!Number.isInteger(days) || days < 1 || days > 7) {
    process.stderr.write(`Invalid --days "${opts.days}". Use a whole number from 1 to 7.\n`);
    return 1;
  }

  if (!STYLES[opts.style]) {
    process.stderr.write(`Invalid --style "${opts.style}". Use one of: budget, comfort, premium.\n`);
    return 1;
  }

  const startDate = toDate(String(opts.start));
  if (!startDate) {
    process.stderr.write(`Invalid --start "${opts.start}". Use an ISO date, e.g. --start 2026-04-12.\n`);
    return 1;
  }
  if (errors.length) {
    for (const e of errors) process.stderr.write(`${e}\n`);
    process.stderr.write('Run with --help for usage.\n');
    return 1;
  }

  let weatherInfo = { requested: false, ok: false, source: null, note: '', byDate: {} };
  if (opts.weather) {
    weatherInfo = await fetchWeather(city, startDate, days);
  }

  const seed = fnv1a(`${city.name}|${budget}|${days}|${opts.start}`);
  const result = plan({ ...city, __dataVersion: data.version }, { ...opts, budget, days, start: isoDate(startDate) }, weatherInfo, seed);

  const output = opts.json ? `${JSON.stringify(result, null, 2)}\n` : renderText(result);
  if (opts.out) {
    try {
      writeFileSync(opts.out, output, 'utf8');
      process.stderr.write(`Wrote ${opts.out} (${Buffer.byteLength(output, 'utf8')} bytes).\n`);
    } catch (err) {
      process.stderr.write(`Could not write ${opts.out}: ${err.message}\n`);
      return 1;
    }
    if (opts.json) process.stdout.write(output);
    return 0;
  }
  process.stdout.write(output);
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    process.stderr.write(`Unexpected failure: ${err && err.stack ? err.stack : err}\n`);
    process.exit(1);
  });
