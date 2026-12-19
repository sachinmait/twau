import { getAllMissions } from '@/features/curriculum/curriculum';
import {
  CURRENT_SCHEMA_VERSION,
  isValidEnvelope,
  sanitizeAlias,
  type ProgressEnvelope,
} from './storage';

export const MAX_IMPORT_BYTES = 512 * 1024; // 512 KiB safeguard

export interface BackupWrapper {
  exportFormat: 'ct-quest-backup';
  schemaVersion: number;
  exportedAt: string;
  envelope: ProgressEnvelope;
}

export interface ImportPreview {
  alias: string;
  schemaVersion: number;
  completedMissions: number;
  draftsCount: number;
  independentMasteryCount: number;
}

export interface ImportValidationResult {
  ok: boolean;
  envelope?: ProgressEnvelope;
  preview?: ImportPreview;
  error?: string;
}

export function exportEnvelopeToJson(envelope: ProgressEnvelope): string {
  const payload: BackupWrapper = {
    exportFormat: 'ct-quest-backup',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    envelope: {
      ...envelope,
      alias: sanitizeAlias(envelope.alias),
    },
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

/**
 * Strictly validates an imported backup JSON string before touching local state.
 * Rejects oversized inputs, script/HTML injection, prototype pollution keys, and unsupported schema versions.
 */
export function parseAndValidateImportJson(rawText: string): ImportValidationResult {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return { ok: false, error: 'Backup file is empty.' };
  }

  const byteLen = new TextEncoder().encode(rawText).length;
  if (byteLen > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: `Backup file exceeds the ${Math.round(MAX_IMPORT_BYTES / 1024)} KiB safety limit.`,
    };
  }

  // Block executable HTML / script injection payloads
  if (/<script|javascript:|onerror\s*=|onload\s*=/i.test(rawText)) {
    return {
      ok: false,
      error: 'Unsafe script or HTML content detected in backup file. Import rejected.',
    };
  }

  // Block prototype pollution keys
  if (/"(__proto__|constructor|prototype)"\s*:/i.test(rawText)) {
    return {
      ok: false,
      error: 'Unsafe object key detected in backup file. Import rejected.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid CT Quest backup file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup JSON must be an object.' };
  }

  const record = parsed as Record<string, unknown>;
  const candidate =
    record.exportFormat === 'ct-quest-backup' && record.envelope ? record.envelope : parsed;

  if (!isValidEnvelope(candidate)) {
    return {
      ok: false,
      error: `Unsupported schema version or invalid CT Quest backup structure (expected schemaVersion ${CURRENT_SCHEMA_VERSION}).`,
    };
  }

  const cleanEnvelope: ProgressEnvelope = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    curriculumVersion: candidate.curriculumVersion,
    profileId: candidate.profileId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'local-imported',
    alias: sanitizeAlias(candidate.alias),
    guestMode: false,
    lastVisitedRoute:
      typeof candidate.lastVisitedRoute === 'string' && candidate.lastVisitedRoute.startsWith('/')
        ? candidate.lastVisitedRoute.slice(0, 80)
        : null,
    preferences: { ...candidate.preferences },
    progress: candidate.progress && typeof candidate.progress === 'object' ? { ...candidate.progress } : {},
    drafts: candidate.drafts && typeof candidate.drafts === 'object' ? { ...candidate.drafts } : {},
  };

  const progressEntries = Object.values(cleanEnvelope.progress);
  const completedMissions = progressEntries.filter(
    (p) =>
      p.status === 'digital-complete' ||
      p.status === 'artifact-pending' ||
      p.status === 'reviewed',
  ).length;
  const independentMasteryCount = progressEntries.filter(
    (p) =>
      (p.status === 'digital-complete' ||
        p.status === 'artifact-pending' ||
        p.status === 'reviewed') &&
      !p.assisted,
  ).length;

  return {
    ok: true,
    envelope: cleanEnvelope,
    preview: {
      alias: cleanEnvelope.alias,
      schemaVersion: cleanEnvelope.schemaVersion,
      completedMissions,
      draftsCount: Object.keys(cleanEnvelope.drafts).length,
      independentMasteryCount,
    },
  };
}

/**
 * Neutralises spreadsheet formula injection (=, +, -, @, tab, CR) and escapes RFC 4180 quotes.
 */
export function sanitizeCsvCell(value: string | number | boolean): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a safe, non-identifying CSV progress summary across all 59 missions.
 */
export function exportProgressToSafeCsv(envelope: ProgressEnvelope): string {
  const header = [
    'local_alias',
    'mission_id',
    'grade',
    'unit',
    'title',
    'status',
    'independent_mastery',
    'assisted',
    'stars',
    'updated_at',
  ].join(',');

  const rows = getAllMissions().map(({ grade, unit, mission }) => {
    const p = envelope.progress[mission.id];
    const status = p?.status ?? 'not-started';
    const completed =
      status === 'digital-complete' || status === 'artifact-pending' || status === 'reviewed';
    const independentMastery = completed && !p?.assisted;

    return [
      sanitizeCsvCell(envelope.guestMode ? 'Guest Explorer' : sanitizeAlias(envelope.alias)),
      sanitizeCsvCell(mission.id),
      sanitizeCsvCell(grade.grade),
      sanitizeCsvCell(unit.id),
      sanitizeCsvCell(mission.title),
      sanitizeCsvCell(status),
      sanitizeCsvCell(independentMastery ? 'yes' : 'no'),
      sanitizeCsvCell(p?.assisted ? 'yes' : 'no'),
      sanitizeCsvCell(p?.stars ?? 0),
      sanitizeCsvCell(p?.updatedAt ?? ''),
    ].join(',');
  });

  return `${[header, ...rows].join('\n')}\n`;
}

export function triggerTextDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
