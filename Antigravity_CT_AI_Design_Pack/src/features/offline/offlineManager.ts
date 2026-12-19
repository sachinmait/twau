export type OfflineState = 'unsupported' | 'not-prepared' | 'preparing' | 'ready' | 'error';

export interface OfflineStatusSummary {
  state: OfflineState;
  cachedCount: number;
  message: string;
}

const CACHE_NAME = 'ct-quest-offline-v1';

export function isOfflineSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'caches' in window
  );
}

export async function inspectOfflineStatus(): Promise<OfflineStatusSummary> {
  if (!isOfflineSupported()) {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message:
        'Offline caching is unavailable in this browser or context (requires HTTPS or localhost). Core app remains playable when served locally.',
    };
  }
  try {
    const cache = await window.caches.open(CACHE_NAME);
    const keys = await cache.keys();
    if (keys.length > 0) {
      return {
        state: 'ready',
        cachedCount: keys.length,
        message: `Offline mode prepared: ${keys.length} same-origin files cached locally. Your saved worksheet progress stays protected in localStorage.`,
      };
    }
    return {
      state: 'not-prepared',
      cachedCount: 0,
      message: 'Offline mode is opt-in and not prepared yet. Click Prepare Offline Mode while connected to cache all app files on this browser.',
    };
  } catch {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message: 'Browser cache storage is blocked or unavailable in this session.',
    };
  }
}

function sendSwMessage<T>(sw: ServiceWorker, payload: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => reject(new Error('Service worker timed out.')), 15000);
    channel.port1.onmessage = (event) => {
      window.clearTimeout(timeout);
      resolve(event.data as T);
    };
    sw.postMessage(payload, [channel.port2]);
  });
}

export async function prepareOfflineMode(): Promise<OfflineStatusSummary> {
  if (!isOfflineSupported()) {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message: 'Offline caching requires Service Workers and Cache Storage (HTTPS or localhost).',
    };
  }
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    await navigator.serviceWorker.ready;
    const worker = reg.active ?? reg.waiting ?? reg.installing;
    if (!worker) {
      return {
        state: 'error',
        cachedCount: 0,
        message: 'Service worker registered, but did not become active yet. Try again in a moment.',
      };
    }
    const resp = await sendSwMessage<{ ok: boolean; cachedCount?: number; error?: string }>(
      worker,
      { type: 'PREPARE_OFFLINE' },
    );
    if (!resp.ok) {
      return {
        state: 'error',
        cachedCount: 0,
        message: resp.error ?? 'Could not cache all files for offline use.',
      };
    }
    return {
      state: 'ready',
      cachedCount: resp.cachedCount ?? 0,
      message: `Offline mode ready: ${resp.cachedCount ?? 0} same-origin app files cached locally. Local learner progress is preserved.`,
    };
  } catch (err) {
    return {
      state: 'error',
      cachedCount: 0,
      message: `Offline preparation failed safely: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function clearOfflineCache(): Promise<OfflineStatusSummary> {
  if (!isOfflineSupported()) {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message: 'Offline cache storage is unavailable.',
    };
  }
  try {
    const keys = await window.caches.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith('ct-quest-offline-')).map((k) => window.caches.delete(k)),
    );
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    return {
      state: 'not-prepared',
      cachedCount: 0,
      message: 'Offline cache cleared. Your saved worksheet progress in localStorage was NOT deleted.',
    };
  } catch {
    return {
      state: 'error',
      cachedCount: 0,
      message: 'Could not clear browser cache storage.',
    };
  }
}
