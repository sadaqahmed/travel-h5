// Free daily forecast from Open-Meteo (no API key). The planner calls this before it
// builds an itinerary and treats it as optional: any failure returns ok:false so the
// plan can be produced without weather instead of an error page.

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const CACHE_PREFIX = 'travel-weather:';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const TIMEOUT = 10000;
const ATTEMPTS = 2;

// WMO weather interpretation codes used by Open-Meteo.
const WMO = {
  0: ['Clear sky', 'sun'],
  1: ['Mainly clear', 'sun'],
  2: ['Partly cloudy', 'cloud'],
  3: ['Overcast', 'cloud'],
  45: ['Fog', 'cloud'],
  48: ['Freezing fog', 'cloud'],
  51: ['Light drizzle', 'rain'],
  53: ['Drizzle', 'rain'],
  55: ['Heavy drizzle', 'rain'],
  56: ['Freezing drizzle', 'rain'],
  57: ['Freezing drizzle', 'rain'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light showers', 'rain'],
  81: ['Showers', 'rain'],
  82: ['Violent showers', 'rain'],
  85: ['Snow showers', 'snow'],
  86: ['Heavy snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm with hail', 'storm'],
  99: ['Thunderstorm with hail', 'storm']
};

/** Short English condition and icon key (`sun` | `cloud` | `rain` | `snow` | `storm`). */
export function weatherInfo(code) {
  const [condition, icon] = WMO[Number(code)] || ['Mixed conditions', 'cloud'];
  return { code: Number(code), condition, icon };
}

const isoDate = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const round = (value) => (Number.isFinite(Number(value)) ? Math.round(Number(value)) : null);

// "2026-12-23T07:31" -> "07:31"; the API always answers in the requested zone.
const clock = (value) => {
  const match = /T(\d{2}:\d{2})/.exec(String(value || ''));
  return match ? match[1] : '';
};

const readCache = (key) => {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry || !entry.at || Date.now() - entry.at > CACHE_TTL) return null;
    return entry.payload || null;
  } catch (e) {
    return null;
  }
};

const writeCache = (key, payload) => {
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), payload }));
  } catch (e) {
    // Private mode or a full quota: the forecast is simply refetched next time.
  }
};

const unavailable = (note) => ({ ok: false, byDate: {}, note });

// The API always answers seven days from today; a trip only needs its own window.
const sliceForTrip = (payload, startDate, tripDays, fromCache) => {
  const dates = Object.keys(payload.byDate)
    .sort()
    .filter((date) => date >= startDate)
    .slice(0, tripDays);
  if (!dates.length) return unavailable('The forecast does not reach this start date.');
  const byDate = {};
  dates.forEach((date) => {
    byDate[date] = payload.byDate[date];
  });
  return {
    ok: true,
    byDate,
    note: `Open-Meteo daily forecast, ${dates[0]} to ${dates[dates.length - 1]}.`,
    cached: fromCache
  };
};

/**
 * Daily forecast for a coordinate.
 * @returns {Promise<{ok: boolean, byDate: Object, note: string}>}
 */
export async function getForecast({ lat, lon, timezone, start, days } = {}) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return unavailable('No coordinates for this city, so no forecast was requested.');
  }

  const startDate = isoDate(start || new Date());
  const tripDays = Math.min(7, Math.max(1, Math.round(Number(days)) || 1));
  // Rounded coordinates keep neighbouring hotels on the same cached response.
  const key = `${CACHE_PREFIX}${latitude.toFixed(2)}|${longitude.toFixed(2)}|${startDate}`;

  const cached = readCache(key);
  if (cached && cached.byDate) return sliceForTrip(cached, startDate, tripDays, true);

  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    timezone: timezone || 'auto',
    forecast_days: '7'
  });

  const url = `${ENDPOINT}?${params.toString()}`;
  // Both attempts share one abort budget, so a slow network cannot stretch the wait:
  // the first attempt is retried once on a network error or an abort, without a delay.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return unavailable(`Forecast service answered ${response.status}.`);
        const json = await response.json();
        const daily = json && json.daily;
        if (!daily || !Array.isArray(daily.time) || !daily.time.length) {
          return unavailable('The forecast response was empty.');
        }

        const byDate = {};
        daily.time.forEach((date, index) => {
          const info = weatherInfo(daily.weather_code ? daily.weather_code[index] : 2);
          byDate[date] = {
            code: info.code,
            condition: info.condition,
            icon: info.icon,
            tempMax: round(daily.temperature_2m_max ? daily.temperature_2m_max[index] : null),
            tempMin: round(daily.temperature_2m_min ? daily.temperature_2m_min[index] : null),
            rain: round(daily.precipitation_probability_max ? daily.precipitation_probability_max[index] : 0) || 0,
            sunrise: clock(daily.sunrise ? daily.sunrise[index] : ''),
            sunset: clock(daily.sunset ? daily.sunset[index] : '')
          };
        });

        // The full seven-day window is cached so a longer trip can reuse it.
        const payload = { ok: true, byDate, note: '' };
        const sliced = sliceForTrip(payload, startDate, tripDays, false);
        if (!sliced.ok) return sliced;
        writeCache(key, payload);
        return sliced;
      } catch (error) {
        // Network error or abort: fall through to the retry, then give up quietly.
      }
    }
    return unavailable('Forecast unavailable: the weather service could not be reached.');
  } finally {
    clearTimeout(timer);
  }
}
