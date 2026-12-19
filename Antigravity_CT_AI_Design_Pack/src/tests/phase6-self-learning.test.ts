import { describe, expect, it } from 'vitest';
import { getAllImplementedConfigs } from '@/data/missions/registry';
import {
  computeMissionMastery,
  evaluateAdaptiveTaskResponse,
  recommendNextMission,
} from '@/features/adaptive/adaptiveEngine';
import {
  COMPANIONS,
  EXPRESSION_LABELS,
  getStageMentor,
} from '@/features/companions/companions';
import { createEmptyDraft } from '@/features/progress/storage';

describe('Phase 6: Character-Led Mentors & 6 Pedagogical Expressions', () => {
  it('maps each self-learning stage to its responsible virtual mentor and defines all 6 expressions', () => {
    expect(getStageMentor('discover').id).toBe('tara');
    expect(getStageMentor('understand').id).toBe('tara');
    expect(getStageMentor('watch').id).toBe('binni');
    expect(getStageMentor('practice').id).toBe('binni');
    expect(getStageMentor('challenge').id).toBe('kiko');
    expect(getStageMentor('remediate').id).toBe('kiko');
    expect(getStageMentor('reflect').id).toBe('nila');
    expect(getStageMentor('artifact').id).toBe('nila');
    expect(getStageMentor('progress').id).toBe('nila');

    expect(COMPANIONS.tara.mentorTitle).toBe('The Concept Mentor');
    expect(COMPANIONS.binni.mentorTitle).toBe('The Activity Mentor');
    expect(COMPANIONS.kiko.mentorTitle).toBe('The Problem-Solving Mentor');
    expect(COMPANIONS.nila.mentorTitle).toBe('The Reflection Mentor');

    expect(Object.keys(EXPRESSION_LABELS)).toEqual([
      'explaining',
      'thinking',
      'demonstrating',
      'hint',
      'recognising',
      'encouraging',
    ]);
  });
});

describe('Phase 6: Client-Side Rule-Based Adaptive Learning Engine', () => {
  it('escalates remediation cleanly across 1st, 2nd and 3rd+ incorrect attempts without penalties', () => {
    const wrongRec = {
      passed: false,
      assisted: false,
      feedback: 'Check order.',
      status: 'needs-revision' as const,
    };

    const r1 = evaluateAdaptiveTaskResponse(wrongRec, {
      attempts: 1,
      consecutiveIncorrect: 1,
      maxHintLevelUsed: 0,
      lastUpdatedAt: new Date().toISOString(),
    });
    expect(r1.actionType).toBe('conceptual-hint');
    expect(r1.mentorId).toBe('kiko');
    expect(r1.recommendedHintLevel).toBe(2);

    const r2 = evaluateAdaptiveTaskResponse(wrongRec, {
      attempts: 2,
      consecutiveIncorrect: 2,
      maxHintLevelUsed: 2,
      lastUpdatedAt: new Date().toISOString(),
    });
    expect(r2.actionType).toBe('highlight-step');
    expect(r2.mentorId).toBe('kiko');
    expect(r2.recommendedHintLevel).toBe(3);

    const r3 = evaluateAdaptiveTaskResponse(wrongRec, {
      attempts: 3,
      consecutiveIncorrect: 3,
      maxHintLevelUsed: 3,
      lastUpdatedAt: new Date().toISOString(),
    });
    expect(r3.actionType).toBe('worked-example');
    expect(r3.mentorId).toBe('binni');
    expect(r3.recommendedHintLevel).toBe(4);
  });

  it('distinguishes assisted completion from independent conceptual mastery and triggers welcome-back recap', () => {
    const configs = getAllImplementedConfigs();
    const g3m1 = configs.find((c) => c.missionId === 'G3-U1-M1')!;

    // Assisted pass triggers fresh-practice recommendation, NOT independent mastery
    const assistedRes = evaluateAdaptiveTaskResponse(
      { passed: true, assisted: true, feedback: 'Done', status: 'checked' },
      { attempts: 2, consecutiveIncorrect: 0, maxHintLevelUsed: 4, lastUpdatedAt: new Date().toISOString() },
      false,
    );
    expect(assistedRes.actionType).toBe('independent-retry');
    expect(assistedRes.offerFreshPractice).toBe(true);

    // Assisted mission completion != demonstrated mastery
    const draftAssisted = createEmptyDraft(g3m1);
    for (const id of g3m1.completion.objectiveTaskIds) {
      draftAssisted.checks[id] = { passed: true, assisted: true, feedback: 'Ok', status: 'checked' };
    }
    const mAssisted = computeMissionMastery(draftAssisted, g3m1);
    expect(mAssisted.demonstratedMastery).toBe(false);
    expect(mAssisted.offerAdvancedChallenge).toBe(false);
    expect(mAssisted.assistedOnlyTasks).toBe(g3m1.completion.objectiveTaskIds.length);

    // Independent completion unlocks mastery & optional advanced extension
    const draftIndependent = createEmptyDraft(g3m1);
    for (const id of g3m1.completion.objectiveTaskIds) {
      draftIndependent.checks[id] = { passed: true, assisted: false, feedback: 'Ok', status: 'checked' };
    }
    const mIndependent = computeMissionMastery(draftIndependent, g3m1);
    expect(mIndependent.demonstratedMastery).toBe(true);
    expect(mIndependent.offerAdvancedChallenge).toBe(true);

    // Returning after >10 minutes on in-progress mission triggers Welcome-Back Recap
    const draftBreak = createEmptyDraft(g3m1);
    draftBreak.connectPredictionId = 'p1';
    draftBreak.updatedAt = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    expect(computeMissionMastery(draftBreak, g3m1).returningAfterBreak).toBe(true);

    // Next-mission recommendation prioritises revisiting assisted mission for independent practice
    const rec = recommendNextMission({
      'G3-U1-M1': {
        status: 'digital-complete',
        stars: 2,
        assisted: true,
        checks: { q1: true },
        updatedAt: new Date().toISOString(),
      },
    });
    expect(rec?.missionId).toBe('G3-U1-M1');
    expect(rec?.reason).toMatch(/independently/i);
  });
});

describe('Phase 6: Editorial & Self-Learning Completeness Audit Across All 59 Missions', () => {
  it('ensures every mission has Stage B Understand, Stage C Watch & Learn, and zero AI filler hype', () => {
    const configs = getAllImplementedConfigs();
    expect(configs).toHaveLength(59);

    const bannedFiller = /\b(Awesome!|Spot on!|WOOHOO|Brilliant!|Oops!|Embark on an exciting)\b/i;

    for (const cfg of configs) {
      expect(cfg.understand).toBeDefined();
      expect(cfg.understand!.explanation.length).toBeGreaterThan(15);
      expect(cfg.workedExample).toBeDefined();
      expect(cfg.workedExample!.steps.length).toBeGreaterThanOrEqual(3);

      const serialized = JSON.stringify(cfg);
      expect(serialized).not.toMatch(bannedFiller);
    }
  });
});
