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
      message: "Offline lessons aren't available in this browser right now. You can still learn while connected.",
    };
  }
  try {
    const cache = await window.caches.open(CACHE_NAME);
    const keys = await cache.keys();
    if (keys.length > 0) {
      return {
        state: 'ready',
        cachedCount: keys.length,
        message: 'Offline lessons are ready on this device.',
      };
    }
    return {
      state: 'not-prepared',
      cachedCount: 0,
      message: 'Connect to the internet and choose Prepare lessons to use them without Wi-Fi.',
    };
  } catch {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message: "Your browser couldn't check offline lessons. You can still learn while connected.",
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
      message: "Offline lessons aren't available in this browser right now. You can still learn while connected.",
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
        message: 'Offline lessons could not be prepared yet. Try again in a moment.',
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
        message: "Offline lessons couldn't be prepared. Please try again.",
      };
    }
    return {
      state: 'ready',
      cachedCount: resp.cachedCount ?? 0,
      message: 'Offline lessons are ready. You can now use them without an internet connection.',
    };
  } catch {
    return {
      state: 'error',
      cachedCount: 0,
      message: "Offline lessons couldn't be prepared. Please try again while connected.",
    };
  }
}

export async function clearOfflineCache(): Promise<OfflineStatusSummary> {
  if (!isOfflineSupported()) {
    return {
      state: 'unsupported',
      cachedCount: 0,
      message: "Offline lessons aren't available in this browser right now.",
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
      message: 'Offline lessons have been removed. Your saved progress is still here.',
    };
  } catch {
    return {
      state: 'error',
      cachedCount: 0,
      message: "Offline lessons couldn't be removed. Please try again.",
    };
  }
}
