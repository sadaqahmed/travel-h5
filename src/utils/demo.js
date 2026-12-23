// Offline demo engine. Everything here runs in the browser, so the app stays usable
// when the Spring Boot API is unreachable (the public demo never runs the backend).
//
// The plan is built from the researched data in ../data/cities.js and, when the free
// Open-Meteo forecast is reachable, from a real daily forecast. The same city, budget,
// day count and start date always produce the same itinerary.

import { CITIES, findCity } from '../data/cities';
import { getForecast } from './weather';

const DEFAULT_CITY = 'Chengdu';
const SLOTS = ['morning', 'afternoon', 'evening'];
const RAIN_SWAP_THRESHOLD = 55; // percent chance of rain that moves a slot indoors
const WALK_KMH = 4.5;
const DAY_AREA_KM = 4.5; // a day's three stops should sit this close to each other

const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const WEEKDAY_NAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
};

const seededRandom = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffle = (list, random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const floorToTen = (value) => Math.max(0, Math.floor(value / 10) * 10);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// ---------------------------------------------------------------- dates

const isoDate = (date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const parseDate = (value) => {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(value || '').trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
};

const addDays = (date, count) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);

const prettyDate = (date) => `${date.getDate()} ${MONTH_NAME[date.getMonth()]}`;

// ---------------------------------------------------------------- opening hours

/** Weekdays (0 = Sunday) a spot is closed, parsed from strings like "closed Mon, Tue". */
const closedWeekdays = (hours) => {
  const match = /closed\s+(.+)$/i.exec(String(hours || ''));
  if (!match) return [];
  const days = [];
  const token = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g;
  let found;
  while ((found = token.exec(match[1]))) {
    const index = WEEKDAY_INDEX[found[1]];
    if (!days.includes(index)) days.push(index);
  }
  return days;
};

// ---------------------------------------------------------------- geography

const toRad = (degrees) => (degrees * Math.PI) / 180;

const hasCoords = (spot) => Number.isFinite(spot.lat) && Number.isFinite(spot.lon);

const haversineKm = (from, to) => {
  const dLat = toRad(to.lat - from.lat);
  const dLon = toRad(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
};

// Spots without coordinates cannot be routed, so they never win a "nearest" comparison.
const distanceKm = (from, to) =>
  hasCoords(from) && hasCoords(to) ? haversineKm(from, to) : Infinity;

const nearestSpot = (from, candidates) => {
  let best = null;
  let bestKm = Infinity;
  candidates.forEach((spot) => {
    const km = distanceKm(from, spot);
    if (km < bestKm) {
      bestKm = km;
      best = spot;
    }
  });
  return best;
};

const mapsSearchUrl = (spot) =>
  hasCoords(spot) ? `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}` : '';

/** Day-level walking route: morning as origin, evening as destination, afternoon as waypoint. */
const routeUrl = (spots) => {
  const points = spots.filter(hasCoords);
  if (points.length < 2) return '';
  const origin = `${points[0].lat},${points[0].lon}`;
  const destination = `${points[points.length - 1].lat},${points[points.length - 1].lon}`;
  const waypoints = points
    .slice(1, -1)
    .map((spot) => `${spot.lat},${spot.lon}`)
    .join('|');
  const base = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
  return waypoints ? `${base}&waypoints=${waypoints}` : base;
};

// ---------------------------------------------------------------- spot picking

const slotScore = (spot, slot, rainy) => {
  let score = 0;
  if (spot.tags.includes(slot)) score += 3;
  if (slot === 'morning' && spot.tags.includes('food')) score += 1;
  if (slot === 'evening' && (spot.tags.includes('nightlife') || spot.tags.includes('food'))) score += 1;
  if (slot === 'evening' && spot.tags.includes('view')) score += 1;
  if (slot === 'afternoon' && spot.indoor) score += 1;
  if (rainy && spot.indoor) score += 6;
  return score;
};

// Usage is subtracted so a second day does not simply repeat the first; once every spot
// has been used the least-used ones come back.
const bestForSlot = (pool, slot, rainy, usage, taken) => {
  let best = null;
  let bestScore = -Infinity;
  pool.forEach((spot) => {
    if (taken.has(spot.name)) return;
    const score = slotScore(spot, slot, rainy) - (usage.get(spot.name) || 0) * 10;
    if (score > bestScore) {
      bestScore = score;
      best = spot;
    }
  });
  return best;
};

// Three stops per day, ordered by proximity so the legs stay walkable: the morning anchor
// comes from the seeded scoring, then each next stop is the nearest candidate to the one
// before it. Spots used on earlier days are skipped while a fresh candidate remains.
// The slot names simply follow that order, so morning is the first spot chosen.
const pickDaySpots = (candidates, rainy, usage) => {
  const ordered = [];
  const taken = new Set();
  const take = (spot) => {
    if (!spot || taken.has(spot.name)) return false;
    taken.add(spot.name);
    ordered.push(spot);
    return true;
  };

  // A day should stay in one area: an anchor with no walking-distance neighbour would
  // force every leg of that day into a cross-town hop.
  const anchored = candidates.filter((spot) =>
    candidates.some((other) => other !== spot && distanceKm(spot, other) <= DAY_AREA_KM)
  );
  take(bestForSlot(anchored.length ? anchored : candidates, 'morning', rainy, usage, taken));
  while (ordered.length < SLOTS.length) {
    const free = candidates.filter((spot) => !taken.has(spot.name));
    const fresh = free.filter((spot) => !(usage.get(spot.name) || 0));
    if (!take(nearestSpot(ordered[ordered.length - 1], fresh.length ? fresh : free))) break;
  }
  return ordered;
};

// ---------------------------------------------------------------- plan pieces

const toPlanSpot = (spot, slot, swapped) => ({
  spot: spot.name,
  slot,
  duration: `${spot.duration} h`,
  durationHours: spot.duration,
  ticket: spot.ticket > 0 ? `¥${spot.ticket}` : 'Free',
  ticketAmount: spot.ticket,
  transportation: spot.transport,
  description: spot.note,
  area: spot.area,
  lat: spot.lat,
  lon: spot.lon,
  hours: spot.hours,
  indoor: Boolean(spot.indoor),
  tags: spot.tags,
  weatherSwapped: Boolean(swapped),
  mapsUrl: mapsSearchUrl(spot)
});

const legHint = (km, minutes, toSpot) => {
  if (km <= 1.2) return `Walk it — ${minutes} min on foot`;
  if (km <= DAY_AREA_KM) return `Walkable — ${minutes} min on foot, or ${toSpot.transport}`;
  return `Too far to walk — ${toSpot.transport}`;
};

const buildLegs = (slotSpots) => {
  const legs = [];
  for (let i = 0; i < slotSpots.length - 1; i += 1) {
    const from = slotSpots[i];
    const to = slotSpots[i + 1];
    if (!hasCoords(from) || !hasCoords(to)) continue;
    const km = haversineKm(from, to);
    const minutes = Math.max(1, Math.round((km / WALK_KMH) * 60));
    legs.push({
      from: from.name,
      to: to.name,
      minutes,
      meters: Math.max(10, Math.round((km * 1000) / 10) * 10),
      kilometers: Math.round(km * 10) / 10,
      walkable: km <= DAY_AREA_KM,
      hint: legHint(km, minutes, to)
    });
  }
  return legs;
};

// ---------------------------------------------------------------- city helpers

const genericCity = (name) => ({
  name,
  lat: null,
  lon: null,
  timezone: 'Asia/Shanghai',
  currency: 'CNY',
  tagline: 'A walkable city, planned the same way: one anchor sight per half day.',
  bestSeason: 'spring and autumn',
  avgHotel: 380,
  avgFood: 160,
  transitPerDay: 30,
  spots: [
    {
      name: `${name} old town walk`, area: 'Old town', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Metro or bus to the old town gate', hours: '24 hours, daily',
      indoor: false, tags: ['morning', 'walk'],
      note: 'Start early, when the lanes still belong to residents rather than tour groups.'
    },
    {
      name: `${name} city museum`, area: 'Civic centre', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Bus to the civic centre', hours: '09:00-17:00, closed Mon',
      indoor: true, tags: ['museum', 'morning'],
      note: 'A quick way to understand what the region is known for before you walk it.'
    },
    {
      name: `${name} central park`, area: 'Centre', lat: null, lon: null, duration: 1.5,
      ticket: 0, transport: 'Walk from the main square', hours: '24 hours, daily',
      indoor: false, tags: ['morning', 'park'],
      note: 'Green space, exercise groups and a tea stall that has been there for decades.'
    },
    {
      name: `${name} riverside promenade`, area: 'Riverfront', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Bus to the riverfront', hours: '24 hours, daily',
      indoor: false, tags: ['afternoon', 'walk'],
      note: 'A flat walk with the local skyline on one side and the water on the other.'
    },
    {
      name: `${name} market district`, area: 'Market', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Metro to the market stop', hours: '08:00-20:00, daily',
      indoor: true, tags: ['afternoon', 'food', 'shopping'],
      note: 'Produce, snacks and cheap souvenirs in one place; go before the lunch rush.'
    },
    {
      name: `${name} art district`, area: 'Design quarter', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Bus to the design quarter', hours: '10:00-18:00, closed Mon',
      indoor: true, tags: ['afternoon', 'art'],
      note: 'Converted warehouses with small galleries and a good coffee counter.'
    },
    {
      name: `${name} night food street`, area: 'Pedestrian zone', lat: null, lon: null, duration: 2,
      ticket: 0, transport: 'Metro to the pedestrian zone', hours: '17:00-24:00, daily',
      indoor: false, tags: ['evening', 'food'],
      note: 'Order what the next table is having; it is usually the regional speciality.'
    },
    {
      name: `${name} bridge viewpoint`, area: 'Riverfront', lat: null, lon: null, duration: 1,
      ticket: 0, transport: 'Walk 15 min from the city centre', hours: '24 hours, daily',
      indoor: false, tags: ['evening', 'view'],
      note: 'Lights on the water once the sun is down, and no queue at any hour.'
    },
    {
      name: `${name} local restaurant`, area: 'Centre', lat: null, lon: null, duration: 1.5,
      ticket: 0, transport: 'Walk from the main square', hours: '11:00-22:00, daily',
      indoor: true, tags: ['evening', 'food'],
      note: 'Ask for the regional speciality and a seasonal vegetable; expect about ¥100 each.'
    }
  ]
});

const averageTicket = (city) => {
  const paid = city.spots.filter((spot) => spot.ticket > 0).map((spot) => spot.ticket);
  if (!paid.length) return 60;
  return Math.round(paid.reduce((sum, value) => sum + value, 0) / paid.length);
};

/** Typical per-person cost of one comfortable day in the city. */
const medianDailyCost = (city) => city.avgHotel + city.avgFood + city.transitPerDay + averageTicket(city);

export const DEMO_CITIES = CITIES.map((city) => ({
  name: city.name,
  tagline: city.tagline,
  bestSeason: city.bestSeason
}));

/**
 * Build a plan with the exact shape Detail.vue expects. The forecast is fetched when
 * `weather` is not supplied; pass `weather: null` to build the itinerary without it.
 */
export async function buildDemoPlan({ city, budget, days, start, weather } = {}) {
  const cityName = String(city || DEFAULT_CITY).trim() || DEFAULT_CITY;
  const data = findCity(cityName) || genericCity(cityName);
  const dayCount = clamp(Math.round(Number(days)) || 3, 1, 7);
  const stated = Math.max(0, Math.round(Number(budget)) || 0);

  const startDate = parseDate(start) || new Date();
  const startIso = isoDate(startDate);
  const dates = Array.from({ length: dayCount }, (_, index) => addDays(startDate, index));

  const forecast =
    weather === undefined
      ? await getForecast({
          lat: data.lat,
          lon: data.lon,
          timezone: data.timezone,
          start: startIso,
          days: dayCount
        })
      : weather;

  const random = seededRandom(hash(`${data.name}|${stated}|${dayCount}|${startIso}`));
  const baseOrder = shuffle(data.spots, random);
  const usage = new Map();

  let swappedDays = 0;
  let daysWithWeather = 0;
  let sunrise = '';
  let sunset = '';

  const dailyItinerary = dates.map((date, index) => {
    const weekday = date.getDay();
    // A spot closed that weekday is never chosen; the whole list is only the fallback
    // for a city where fewer than three spots are open.
    const open = baseOrder.filter((spot) => !closedWeekdays(spot.hours).includes(weekday));
    const pool = open.length ? open : baseOrder;
    // A rotation that is coprime with most pool sizes, so a long trip does not fall
    // back into exactly the same three stops as day one.
    const offset = (index * 5) % pool.length;
    const rotated = pool.slice(offset).concat(pool.slice(0, offset));

    const dryOrder = pickDaySpots(rotated, false, usage);
    const today = forecast && forecast.ok ? forecast.byDate[isoDate(date)] : null;
    const rainy = Boolean(today && today.rain >= RAIN_SWAP_THRESHOLD);
    const order = rainy ? pickDaySpots(rotated, true, usage) : dryOrder;

    const day = {
      day: index + 1,
      date: isoDate(date),
      weekday: WEEKDAY_NAME[weekday],
      label: `${prettyDate(date)} ${WEEKDAY_NAME[weekday]}`,
      weatherSwapped: false
    };

    const slotSpots = [];
    order.forEach((spot, slotIndex) => {
      const slot = SLOTS[slotIndex];
      const swapped = rainy && Boolean(dryOrder[slotIndex]) && dryOrder[slotIndex].name !== spot.name;
      if (swapped) day.weatherSwapped = true;
      day[slot] = toPlanSpot(spot, slot, swapped);
      slotSpots.push(spot);
      usage.set(spot.name, (usage.get(spot.name) || 0) + 1);
    });

    if (day.weatherSwapped) swappedDays += 1;
    day.ticketTotal = SLOTS.reduce((sum, slot) => sum + (day[slot] ? day[slot].ticketAmount : 0), 0);
    day.legs = buildLegs(slotSpots);
    day.routeUrl = routeUrl(slotSpots);

    if (today) {
      daysWithWeather += 1;
      day.weather = {
        code: today.code,
        condition: today.condition,
        icon: today.icon,
        tempMax: today.tempMax,
        tempMin: today.tempMin,
        rain: today.rain,
        sunrise: today.sunrise,
        sunset: today.sunset
      };
      if (!sunrise && today.sunrise) sunrise = today.sunrise;
      if (!sunset && today.sunset) sunset = today.sunset;
    }
    return day;
  });

  // ---- budget: keep the existing scaled breakdown so the chart stays truthful
  const nights = Math.max(1, dayCount - 1);
  const scheduledTickets = dailyItinerary.reduce((sum, day) => sum + day.ticketTotal, 0);
  const raw = {
    accommodation: data.avgHotel * nights,
    food: data.avgFood * dayCount,
    transportation: data.transitPerDay * dayCount,
    tickets: scheduledTickets
  };
  const rawMajor = raw.accommodation + raw.food + raw.transportation + raw.tickets;
  const rawTotal = rawMajor + Math.round((rawMajor * 0.08) / 10) * 10;

  // Keep 5% of a stated budget as breathing room so the plan never lands over budget.
  const cap = stated > 0 ? Math.min(rawTotal, Math.floor(stated * 0.95)) : rawTotal;
  const scale = rawTotal > 0 ? cap / rawTotal : 1;

  const accommodation = floorToTen(raw.accommodation * scale);
  const food = floorToTen(raw.food * scale);
  const transportation = floorToTen(raw.transportation * scale);
  const tickets = floorToTen(raw.tickets * scale);
  const other = Math.max(0, cap - (accommodation + food + transportation + tickets));
  const budgetBreakdown = { accommodation, food, transportation, tickets, other };
  const estimatedCost = accommodation + food + transportation + tickets + other;
  const totalBudget = stated > 0 ? stated : estimatedCost;

  const medianDaily = medianDailyCost(data);
  const daily = totalBudget / dayCount;
  const strategy = daily < medianDaily * 0.55 ? 'Budget' : daily < medianDaily * 0.95 ? 'Balanced' : 'Comfort';
  const budgetVerdict = daily < medianDaily * 0.55 ? 'tight' : daily > medianDaily * 2 ? 'generous' : 'ok';

  // ---- confidence
  const hasWeather = daysWithWeather > 0;
  const coversMedian = totalBudget >= medianDaily * dayCount;
  let confidence = 70;
  if (hasWeather) confidence += 10;
  if (coversMedian) confidence += 8;
  if (budgetVerdict === 'tight') confidence -= 15;
  if (swappedDays > 0) confidence -= 10;
  confidence = clamp(confidence, 0, 100);

  const noteParts = ['base 70'];
  if (hasWeather) noteParts.push('+10 live forecast');
  if (coversMedian) noteParts.push('+8 budget covers a typical day');
  if (budgetVerdict === 'tight') noteParts.push('-15 tight budget');
  if (swappedDays > 0) noteParts.push(`-10 for ${swappedDays} rain swap${swappedDays > 1 ? 's' : ''}`);
  if (!hasWeather) noteParts.push('no live forecast for these dates');
  const confidenceNote = `Plan confidence: ${noteParts.join(', ')}.`;

  // ---- warnings
  const warnings = [];
  if (stated > 0 && budgetVerdict === 'tight') {
    warnings.push(
      `¥${stated} for ${dayCount} day${dayCount > 1 ? 's' : ''} in ${data.name} is tight: this plan drops to guesthouse-level rooms and one paid attraction a day.`
    );
  }
  if (stated > 0 && daily < 250) {
    warnings.push('A dorm bed and supermarket meals will be needed to stay inside this figure.');
  }
  if (stated > 0 && budgetVerdict === 'generous') {
    warnings.push('You have far more budget than this plan needs — add a day trip or upgrade the hotel.');
  }
  if (stated <= 0) {
    warnings.push('No budget was entered, so the costs shown are typical mid-range prices for this city.');
  }
  const closureWarnings = [];
  data.spots
    .filter((spot) => spot.tags.includes('headline'))
    .forEach((spot) => {
      const closed = closedWeekdays(spot.hours);
      if (!closed.length) return;
      dates.forEach((date) => {
        if (closed.includes(date.getDay())) {
          closureWarnings.push(
            `${spot.name} is closed on ${isoDate(date)} (${WEEKDAY_NAME[date.getDay()]}); it is not in this plan for that day.`
          );
        }
      });
    });
  warnings.push(...closureWarnings.slice(0, 2));

  // ---- tips
  const firstMorning = dailyItinerary[0] && dailyItinerary[0].morning
    ? dailyItinerary[0].morning.spot
    : 'the first stop';
  const tips = [
    `Book ${firstMorning} online the day before; walk-up ticket queues are the main time sink in ${data.name}.`,
    `A mid-range room in ${data.name} averages about ¥${data.avgHotel} a night, and two proper meals plus snacks about ¥${data.avgFood} a day.`,
    `Metro and shared bikes cost roughly ¥${data.transitPerDay} a day and reach every stop in this plan.`,
    `Best season: ${data.bestSeason}. Weekly closing days are listed on each stop, so a Monday plan looks different from a Saturday one.`
  ];
  if (dayCount > 3) {
    tips.push(`Day ${dayCount} has room to breathe — swap in a half-day trip or keep it as a rest day.`);
  }

  return {
    city: data.name,
    startDate: startIso,
    endDate: isoDate(dates[dates.length - 1]),
    days: dayCount,
    totalBudget,
    estimatedCost,
    strategy,
    budgetVerdict,
    confidence,
    confidenceNote,
    weatherInfo: hasWeather ? { sunrise, sunset, source: 'Open-Meteo' } : null,
    dailyItinerary,
    budgetBreakdown,
    tips: tips.slice(0, 5),
    warnings
  };
}

const KEYWORDS = [
  ['food', ['food', 'eat', 'restaurant', 'dish', 'cuisine', 'breakfast', 'dinner', 'lunch', 'hotpot', 'snack', 'noodle', 'coffee']],
  ['budget', ['budget', 'cost', 'cheap', 'expensive', 'money', 'price', 'yuan', 'rmb', 'afford', 'spend']],
  ['transport', ['transport', 'metro', 'subway', 'bus', 'taxi', 'train', 'airport', 'get around', 'bike']],
  ['weather', ['weather', 'rain', 'temperature', 'season', 'hot', 'cold', 'climate', 'when to visit', 'typhoon']],
  ['nightlife', ['nightlife', 'bar', 'party', 'club', 'live music', 'drink', 'night']],
  ['safety', ['safe', 'safety', 'danger', 'scam', 'theft', 'emergency', 'police']],
  ['shopping', ['shop', 'shopping', 'market', 'souvenir', 'mall', 'buy', 'gift']],
  ['itinerary', ['itinerary', 'plan', 'schedule', 'arrange', 'visit', 'see', 'sightseeing', 'day']]
];

const firstSpotWithTag = (city, tag, fallback) => {
  const spot = city.spots.find((item) => item.tags.includes(tag));
  return spot ? spot.name : fallback;
};

/** A keyword-aware, 2-4 sentence answer used when the chat stream is unavailable. */
export function demoChatReply({ message = '', city = '' } = {}) {
  const cityName = String(city || '').trim();
  const cityLabel = cityName || 'your destination';
  const data = cityName ? findCity(cityName) || genericCity(cityName) : null;
  const prices = data || genericCity('Generic');
  const morningSpot = data ? firstSpotWithTag(data, 'morning', 'the old town') : 'the old town';
  const foodSpot = data ? firstSpotWithTag(data, 'food', morningSpot) : 'the old town';
  const eveningSpot = data ? firstSpotWithTag(data, 'evening', 'a night food street') : 'a night food street';
  const comfortable = medianDailyCost(prices);
  const text = String(message).toLowerCase();

  const topic = KEYWORDS.find(([, words]) => words.some((word) => text.includes(word)))?.[0] || 'generic';

  switch (topic) {
    case 'food':
      return `In ${cityLabel} eat early and eat where locals queue: a breakfast near ${foodSpot} usually costs half of what the tourist lanes charge. For dinner, ${eveningSpot} is a reliable start. Budget about ¥${prices.avgFood} per person per day for two proper meals and a couple of snacks.`;
    case 'budget':
      return `A comfortable day in ${cityLabel} runs about ¥${comfortable} per person with a mid-range room, two meals, local transport and one paid attraction. Swapping to a hostel and skipping one paid sight brings that closer to ¥${Math.round(comfortable * 0.6)}. Open the budget breakdown in your plan to see which line is taking the most.`;
    case 'transport':
      return `The metro plus shared bikes cover almost every stop in ${cityLabel}, and single rides cost ¥2-5. Use the DiDi app late at night — prices are fixed in advance, unlike street taxis. For ${morningSpot} go early, since transport queues build up after 9 am.`;
    case 'weather':
      return `Best season for ${cityLabel} is ${prices.bestSeason}, with mild days and less rain. Summer afternoons get hot and sticky, so put a museum or a long lunch between 1 and 4 pm. Set a start date on the Home page and the plan will use the live forecast where it has one.`;
    case 'nightlife':
      return `Start the evening slowly in ${cityLabel}: ${eveningSpot} works well before the bars fill up. Most places stay open past midnight and it is easy to get a taxi after 10 pm. Agree the fare or use the app, and keep an eye on your drink.`;
    case 'safety':
      return `${cityLabel.charAt(0).toUpperCase() + cityLabel.slice(1)} is generally very safe, including late at night. The real risks are pickpocketing in crowds, overpriced taxis near stations and traffic when you cross. Keep bag zips closed, use meter or app taxis, and save your embassy number before you arrive.`;
    case 'shopping':
      return `Buy souvenirs at neighbourhood markets in ${cityLabel} rather than the scenic-area shops — usually half the price. WeChat Pay and Alipay are accepted almost everywhere, but street stalls still prefer cash. Always ask whether a price is per item or per 500 grams.`;
    case 'itinerary':
      return `A good ${cityLabel} day is mornings outdoors, a long lunch, then one museum or market before dinner. ${morningSpot} is the strongest start, and ${eveningSpot} covers the evening. Set your budget, days and start date on the Home page and the plan will be shaped around them.`;
    default:
      return `Here is how I would plan ${cityLabel}: pick two anchor sights, keep the middle of the day loose, and leave one evening free for whatever looks busy locally. ${morningSpot} is the best morning option. Ask me about food, budget, transport, weather, nightlife, safety or shopping and I will get specific.`;
  }
}

// Saved trips also work without the backend: they are kept in this browser instead.
const LOCAL_TRIPS_KEY = 'travel-local-trips';

export function readLocalTrips() {
  try {
    const raw = localStorage.getItem(LOCAL_TRIPS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

const writeLocalTrips = (trips) => {
  try {
    localStorage.setItem(LOCAL_TRIPS_KEY, JSON.stringify(trips));
  } catch (e) {
    // Storage can be full or blocked; the trip simply is not persisted.
  }
};

export async function saveLocalTrip({ city, budget, days, start }) {
  const plan = await buildDemoPlan({ city, budget, days, start, weather: null });
  const trip = {
    id: `local-${Date.now().toString(36)}`,
    plan,
    createdAt: new Date().toISOString()
  };
  writeLocalTrips([trip, ...readLocalTrips()].slice(0, 50));
  return trip;
}

export function findLocalTrip(id) {
  return readLocalTrips().find((trip) => trip.id === id) || null;
}

export function removeLocalTrip(id) {
  writeLocalTrips(readLocalTrips().filter((trip) => trip.id !== id));
}
