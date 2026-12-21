// Bring-your-own-key client for the chat assistant. The app is served as static files,
// so the key lives in this browser and is sent only to the endpoint saved next to it.

const STORAGE_KEY = 'travel-llm';

const DEFAULTS = {
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  apiKey: ''
};

const clean = (value) => String(value ?? '').trim();

const trimSlashes = (url) => url.replace(/\/+$/, '');

function defaults() {
  return { ...DEFAULTS };
}

/** The saved settings, with defaults filled in for anything missing. */
export function getLlmConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      baseUrl: trimSlashes(clean(parsed.baseUrl)) || DEFAULTS.baseUrl,
      model: clean(parsed.model) || DEFAULTS.model,
      apiKey: clean(parsed.apiKey)
    };
  } catch (e) {
    return defaults();
  }
}

/** Store any subset of the settings; blank values fall back to the defaults. */
export function setLlmConfig(partial = {}) {
  const next = getLlmConfig();
  if ('baseUrl' in partial) next.baseUrl = trimSlashes(clean(partial.baseUrl)) || DEFAULTS.baseUrl;
  if ('model' in partial) next.model = clean(partial.model) || DEFAULTS.model;
  if ('apiKey' in partial) next.apiKey = clean(partial.apiKey);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (e) {
    // Storage can be full or blocked; the settings then last for this session only.
  }
  return next;
}

/** Forget the key and the settings that came with it. */
export function clearLlmConfig() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // Nothing to clean up if storage is unavailable.
  }
  return defaults();
}

export function hasLlmKey() {
  return getLlmConfig().apiKey.length > 0;
}

const httpError = (status) => {
  if (status === 401) return new Error('That API key was rejected. Check it in Profile > AI settings.');
  if (status === 429) return new Error('Rate limited by the provider. Try again in a moment.');
  return new Error(`The AI provider returned ${status}.`);
};

/**
 * Stream a chat completion from the saved endpoint.
 * Each text fragment is passed to `onToken`; the promise resolves with the model name.
 * Abort through `signal` (an AbortSignal) when the view goes away.
 */
export async function streamChat({ messages, onToken, signal }) {
  const config = getLlmConfig();
  if (!config.apiKey) {
    throw new Error('No API key saved. Add one in Profile > AI settings.');
  }

  let response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: true,
        temperature: 0.6
      }),
      signal
    });
  } catch (error) {
    if (error && error.name === 'AbortError') throw error;
    throw new Error('Could not reach the AI endpoint. Check the endpoint in Profile > AI settings.');
  }

  if (!response.ok) throw httpError(response.status);
  if (!response.body) throw new Error('The AI provider sent an empty response.');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let done = false;

  // One SSE frame: "data: {...}" lines carry the text, "data: [DONE]" ends the stream.
  const handleLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    const payload = trimmed.slice(5).trim();
    if (!payload) return;
    if (payload === '[DONE]') {
      done = true;
      return;
    }
    try {
      const json = JSON.parse(payload);
      const token = json && json.choices && json.choices[0] && json.choices[0].delta
        ? json.choices[0].delta.content
        : '';
      if (token) onToken(token);
    } catch (e) {
      // Keep-alive comments and partial frames are not errors.
    }
  };

  try {
    while (!done) {
      const read = await reader.read();
      if (read.done) break;
      buffer += decoder.decode(read.value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // the last piece may be half a line
      for (const line of lines) {
        handleLine(line);
        if (done) break;
      }
    }
    if (!done) handleLine(buffer);
  } finally {
    try {
      reader.cancel();
    } catch (e) {
      // The stream is already closed.
    }
  }

  return config.model;
}
