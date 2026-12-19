import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearLocalEnvelope,
  createDefaultEnvelope,
  loadLocalEnvelope,
  sanitizeAlias,
  saveLocalEnvelope,
  STORAGE_KEY,
} from '@/features/progress/storage';

describe('Local storage adapter', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves and reloads valid envelopes and sanitizes aliases', () => {
    const env = createDefaultEnvelope(false);
    env.alias = sanitizeAlias('  <b>Star Explorer</b>  ');
    env.preferences.companionId = 'nila';
    expect(saveLocalEnvelope(env)).toBe('ready');

    const loaded = loadLocalEnvelope();
    expect(loaded.status).toBe('ready');
    expect(loaded.envelope.preferences.companionId).toBe('nila');
    expect(loaded.envelope.alias).not.toContain('<');
  });

  it('recovers safely from corrupt JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{"schemaVersion":999,"bad":true}');
    const loaded = loadLocalEnvelope();
    expect(loaded.status).toBe('recovered-corrupt');
    expect(loaded.envelope.preferences.companionId).toBe('tara');
  });

  it('falls back to guest mode when localStorage throws', () => {
    const localStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage is blocked', 'SecurityError');
      },
    });

    try {
      const loaded = loadLocalEnvelope();
      expect(loaded.status).toBe('unavailable');
      expect(loaded.envelope.guestMode).toBe(true);
    } finally {
      if (localStorageDescriptor) {
        Object.defineProperty(window, 'localStorage', localStorageDescriptor);
      }
    }
  });

  it('does not write to localStorage when guestMode is enabled', () => {
    const setItemSpy = vi.spyOn(window.localStorage, 'setItem');
    const guest = createDefaultEnvelope(true);
    expect(saveLocalEnvelope(guest)).toBe('guest-only');
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(clearLocalEnvelope()).toBe('ready');
  });
});
