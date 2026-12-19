import { describe, expect, it } from 'vitest';
import {
  curriculum,
  ENGINE_LABELS,
  getAllMissions,
  getGrade,
  getMissionById,
  getMissionCount,
  getUnit,
  getUnitCount,
  parseGradeParam,
} from '@/features/curriculum/curriculum';

describe('Canonical curriculum loader', () => {
  it('exposes exact canonical counts: 4 grades, 16 units, 59 missions, 24 engines', () => {
    expect(curriculum.grades).toHaveLength(4);
    expect(getUnitCount()).toBe(16);
    expect(getMissionCount()).toBe(59);

    const usedEngines = new Set(getAllMissions().map((m) => m.mission.engine));
    expect(usedEngines.size).toBe(24);
    for (const engine of usedEngines) {
      expect(ENGINE_LABELS[engine]).toBeTruthy();
    }
  });

  it('validates query-safe grade, unit, and mission IDs', () => {
    expect(parseGradeParam('3')).toBe(3);
    expect(parseGradeParam('6')).toBe(6);
    expect(parseGradeParam('2')).toBeNull();
    expect(parseGradeParam('3;drop')).toBeNull();

    expect(getUnit(3, '3.1')?.title).toContain('Decomposition');
    expect(getUnit(3, '9.9')).toBeNull();
    expect(getUnit(3, '../3.1')).toBeNull();

    const m1 = getMissionById('G3-U1-M1');
    expect(m1?.grade.grade).toBe(3);
    expect(m1?.unit.id).toBe('3.1');
    expect(m1?.nextMissionId).toBe('G3-U1-M2');
    expect(getMissionById('G6-U4-M5')?.mission.engine).toBe('project');
    expect(getMissionById('INVALID-ID')).toBeNull();
  });

  it('preserves 80/20 unplugged/plugged for G3–4 and 50/50 for G5–6', () => {
    for (const gradeNum of [3, 4, 5, 6] as const) {
      const grade = getGrade(gradeNum);
      const plugged = grade.units.reduce((sum, u) => sum + u.pluggedMinutes, 0);
      const unplugged = grade.units.reduce((sum, u) => sum + u.unpluggedMinutes, 0);
      expect(plugged + unplugged).toBe(grade.annualHours * 60);
      expect(plugged / (plugged + unplugged)).toBeCloseTo(grade.pluggedRatio, 5);
    }
  });
});
