import request, { API_BASE } from './request';
import { enableDemoMode } from './mode';
import {
  DEMO_CITIES,
  buildDemoPlan,
  demoChatReply,
  findLocalTrip,
  removeLocalTrip,
  readLocalTrips,
  saveLocalTrip
} from './demo';

const ok = (data, message) => ({ success: true, code: 200, message, data });

// Every endpoint tries the real backend first and falls back to the demo engine when
// the request fails, times out or answers with a non-success envelope.
const withFallback = async (call, fallback) => {
  try {
    const res = await call();
    if (res && res.success) return res;
  } catch (e) {
    // Network error or timeout (5s) — fall through to the offline demo.
  }
  enableDemoMode();
  return fallback();
};

/** Cities supported by the backend. */
export function getCities() {
  return withFallback(
    () => request.get('/api/travel/cities'),
    () => ok(DEMO_CITIES, 'Cities generated locally')
  );
}

/**
 * Get a trip recommendation.
 * @param {{city: string, budget: number, days: number, start?: string}} data
 */
export function getTravelRecommend(data) {
  return withFallback(
    () => request.post('/api/travel/recommend', data),
    // The plan renders immediately; Detail.vue hydrates the forecast afterwards,
    // so a slow weather service never blocks the itinerary.
    async () => ok(await buildDemoPlan({ ...data, weather: null }), 'Plan generated locally')
  );
}

/** Save a trip (the server regenerates the plan from the same parameters). */
export function saveTrip(data) {
  return withFallback(
    () => request.post('/api/trips', data),
    async () => ok(await saveLocalTrip(data), 'Trip saved in this browser')
  );
}

export function getTrips() {
  return withFallback(
    () => request.get('/api/trips'),
    () => ok(readLocalTrips(), 'Trips loaded from this browser')
  );
}

export function getTrip(id) {
  return withFallback(
    () => request.get(`/api/trips/${id}`),
    () => {
      const trip = findLocalTrip(id);
      return trip
        ? ok(trip, 'Trip loaded from this browser')
        : { success: false, code: 404, message: 'This trip is not stored in this browser.', data: null };
    }
  );
}

export function deleteTrip(id) {
  return withFallback(
    () => request.delete(`/api/trips/${id}`),
    () => {
      removeLocalTrip(id);
      return ok(null, 'Trip deleted');
    }
  );
}

/**
 * Call a streaming (Server-Sent Events) endpoint and report each piece as it arrives.
 * The server sends lines like:  data:{"type":"chunk","content":"..."}  and finally  data:{"done":true}
 */
export async function fetchStream(url, data, onChunk, onComplete, onError) {
  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      onComplete();
    }
  };
  const fail = (message) => {
    if (!finished) {
      finished = true;
      onError(message);
    }
  };

  try {
    // The 5s limit only covers the wait for response headers; a healthy stream may run longer.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let response;
    try {
      response = await fetch(`${API_BASE}/api/travel/${url}`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok || !response.body) {
      fail(`Server returned status ${response.status}`);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = ''; // a network packet may end in the middle of a line, so keep the unfinished part

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop(); // the last piece may be incomplete
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.substring(5).trim();
        if (!jsonStr) continue;
        try {
          const jsonData = JSON.parse(jsonStr);
          if (jsonData.type === 'chunk') onChunk(jsonData.content);
          else if (jsonData.done) finish();
          else if (jsonData.error) fail(jsonData.error);
        } catch (e) {
          fail('Parse failed');
        }
      }
    }
    finish();
  } catch (error) {
    fail('Cannot connect to the server. Is the backend running?');
  }
}

// Types the offline answer out word by word so the chat still feels alive without a backend.
export const streamDemoReply = (reply, onChunk, onComplete) => {
  const words = reply.split(' ');
  let index = 0;
  const next = () => {
    if (index >= words.length) {
      onComplete();
      return;
    }
    onChunk((index === 0 ? '' : ' ') + words[index]);
    index += 1;
    setTimeout(next, 28);
  };
  setTimeout(next, 200);
};

/**
 * Chat with the assistant: streams from the backend, or replays a local answer offline.
 * `onUnavailable` lets the caller answer with its own provider instead of the demo reply.
 */
export function streamChat({ message, city }, onChunk, onComplete, onUnavailable) {
  let delivered = false;
  fetchStream(
    'chat',
    { message, city },
    (chunk) => {
      delivered = true;
      onChunk(chunk);
    },
    onComplete,
    () => {
      if (delivered) {
        onComplete();
        return;
      }
      enableDemoMode();
      if (onUnavailable) {
        onUnavailable();
        return;
      }
      streamDemoReply(demoChatReply({ message, city }), onChunk, onComplete);
    }
  );
}
