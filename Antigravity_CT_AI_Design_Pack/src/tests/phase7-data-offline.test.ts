import { describe, expect, it } from 'vitest';
import { getAllImplementedConfigs } from '@/data/missions/registry';
import {
  exportEnvelopeToJson,
  exportProgressToSafeCsv,
  MAX_IMPORT_BYTES,
  parseAndValidateImportJson,
  sanitizeCsvCell,
} from '@/features/progress/exportImport';
import { createDefaultEnvelope } from '@/features/progress/storage';

describe('Phase 7: Local JSON/CSV Backup Safeguards & Import Abuse Rejection', () => {
  it('exports and re-imports versioned JSON backup cleanly with preview metadata', () => {
    const env = createDefaultEnvelope(false);
    env.alias = 'Explorer 7';
    env.progress['G3-U1-M1'] = {
      status: 'digital-complete',
      stars: 2,
      assisted: false,
      checks: { q1: true, q2: true, q3: true },
      updatedAt: '2026-12-19T12:00:00.000Z',
    };

    const raw = exportEnvelopeToJson(env);
    const parsed = parseAndValidateImportJson(raw);
    expect(parsed.ok).toBe(true);
    expect(parsed.envelope?.alias).toBe('Explorer 7');
    expect(parsed.preview?.completedMissions).toBe(1);
    expect(parsed.preview?.independentMasteryCount).toBe(1);
    expect(parsed.preview?.schemaVersion).toBe(1);
  });

  it('rejects script injection, prototype pollution, oversized backups, corrupt JSON, and unsupported schema versions', () => {
    expect(parseAndValidateImportJson('').ok).toBe(false);
    expect(parseAndValidateImportJson('{not valid json').ok).toBe(false);
    expect(
      parseAndValidateImportJson('{"alias":"<script>alert(1)</script>"}').error,
    ).toMatch(/Unsafe script/i);
    expect(
      parseAndValidateImportJson('{"__proto__":{"polluted":true}}').error,
    ).toMatch(/Unsafe object key/i);

    const huge = 'x'.repeat(MAX_IMPORT_BYTES + 100);
    expect(parseAndValidateImportJson(huge).error).toMatch(/safety limit/i);

    const wrongVersion = createDefaultEnvelope(false);
    wrongVersion.schemaVersion = 99;
    expect(parseAndValidateImportJson(JSON.stringify(wrongVersion)).error).toMatch(
      /Unsupported schema version/i,
    );
  });

  it('exports safe formula-neutralised CSV across all 59 canonical missions', () => {
    expect(sanitizeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(sanitizeCsvCell('+CMD()')).toBe("'+CMD()");
    expect(sanitizeCsvCell('@evil')).toBe("'@evil");

    const env = createDefaultEnvelope(false);
    env.alias = '=HYPERLINK("bad")';
    const csv = exportProgressToSafeCsv(env);
    const lines = csv.trim().split('\n');
    expect(lines).toHaveLength(60); // 1 header + 59 missions
    expect(lines[1]).toMatch(/^"'=HYPERLINK/);
  });
});

describe('Phase 7: Final 59/59 Interactive Worksheet Completeness Check', () => {
  it('verifies every single one of the 59 missions has an in-app interactive worksheet, reflection, artifact, and teacher guide', () => {
    const configs = getAllImplementedConfigs();
    expect(configs).toHaveLength(59);

    for (const cfg of configs) {
      const interactiveTasks = cfg.worksheet.filter(
        (t) => t.type !== 'reflection' && t.type !== 'artifact',
      );
      const reflections = cfg.worksheet.filter((t) => t.type === 'reflection');
      const artifacts = cfg.worksheet.filter((t) => t.type === 'artifact');

      expect(interactiveTasks.length).toBeGreaterThanOrEqual(2);
      expect(reflections.length).toBeGreaterThanOrEqual(1);
      expect(artifacts.length).toBeGreaterThanOrEqual(1);
      expect(cfg.offline.checklist.length).toBeGreaterThanOrEqual(3);
      expect(cfg.teacher.expectedSolutions.length).toBeGreaterThanOrEqual(2);
      expect(cfg.teacher.noDeviceOption.length).toBeGreaterThan(10);
    }
  });
});
