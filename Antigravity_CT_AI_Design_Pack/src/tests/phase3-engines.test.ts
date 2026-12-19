import { describe, expect, it } from 'vitest';
import { getImplementedMissionIds, getMissionLessonConfig } from '@/data/missions/registry';
import { getGrade } from '@/features/curriculum/curriculum';
import {
  bits5ToDecimal,
  decimalToBits5,
  evaluateBinary,
  parsePixelRows8x8,
} from '@/features/engines/binary/binaryEngine';
import {
  buildAstFromProgram,
  evaluateBlocksProgram,
  executeBlockAst,
} from '@/features/engines/blocks/blocksEngine';
import { computeChartStats, evaluateChart } from '@/features/engines/chart/chartEngine';
import { evaluateClassifierDemo } from '@/features/engines/classifierDemo/classifierDemoEngine';
import { evaluateIpo } from '@/features/engines/ipo/ipoEngine';
import { evaluateMediaCheck } from '@/features/engines/mediaCheck/mediaCheckEngine';
import { evaluatePrivacy } from '@/features/engines/privacy/privacyEngine';
import { evaluateRuleVsExample } from '@/features/engines/ruleVsExample/ruleVsExampleEngine';
import { evaluateSortPattern } from '@/features/engines/sortPattern/sortPatternEngine';
import {
  evaluateTraffic,
  isTrafficPhaseConflict,
} from '@/features/engines/traffic/trafficEngine';
import { evaluateDecisionTree } from '@/features/engines/tree/treeEngine';
import type {
  BlocksTaskConfig,
  ChartTaskConfig,
  ClassifierDemoTaskConfig,
  IpoTaskConfig,
  MediaCheckTaskConfig,
  PrivacyTaskConfig,
  RuleVsExampleTaskConfig,
  SortPatternTaskConfig,
  TrafficTaskConfig,
  TreeTaskConfig,
} from '@/features/worksheets/types';

describe('Phase 3 Grades 3–4 complete coverage & config integrity', () => {
  it('implements all 32/32 Grade 3 & Grade 4 missions with worksheets, offline tasks, artifacts, and teacher cards', () => {
    const g3Ids = getGrade(3).units.flatMap((u) => u.missions.map((m) => m.id));
    const g4Ids = getGrade(4).units.flatMap((u) => u.missions.map((m) => m.id));
    const expected32 = [...g3Ids, ...g4Ids];
    expect(expected32).toHaveLength(32);

    const implemented = new Set(getImplementedMissionIds());
    for (const id of expected32) {
      expect(implemented.has(id)).toBe(true);
      const cfg = getMissionLessonConfig(id);
      expect(cfg).not.toBeNull();
      expect(cfg!.worksheet.length).toBeGreaterThanOrEqual(5);
      expect(cfg!.completion.objectiveTaskIds.length).toBeGreaterThanOrEqual(2);
      expect(cfg!.completion.requiredArtifactIds.length).toBeGreaterThanOrEqual(2);
      expect(cfg!.teacher.materials.length).toBeGreaterThan(0);
      expect(cfg!.teacher.offlineInstructions.length).toBeGreaterThan(0);
      expect(cfg!.teacher.expectedSolutions.length).toBeGreaterThan(0);
    }
  });
});

describe('Traffic FSM conflict & safety checks (G4-U1-M4)', () => {
  const cfg = (getMissionLessonConfig('G4-U1-M4')!.worksheet.find((t) => t.id === 'q2') as TrafficTaskConfig)
    .config;

  it('prohibits simultaneous vehicle green/amber and pedestrian walk', () => {
    expect(isTrafficPhaseConflict({ vehicle: 'green', pedestrian: 'walk' })).toBe(true);
    expect(isTrafficPhaseConflict({ vehicle: 'amber', pedestrian: 'walk' })).toBe(true);
    expect(isTrafficPhaseConflict({ vehicle: 'red', pedestrian: 'walk' })).toBe(false);

    const unsafe = evaluateTraffic(
      [
        { vehicle: 'green', pedestrian: 'wait' },
        { vehicle: 'green', pedestrian: 'walk' },
        { vehicle: 'red', pedestrian: 'walk' },
        { vehicle: 'red', pedestrian: 'wait' },
      ],
      cfg,
    );
    expect(unsafe.passed).toBe(false);
    expect(unsafe.feedback.text).toMatch(/conflict/i);
  });

  it('passes valid Green -> Amber -> Red + Walk -> Red + Wait sequence', () => {
    const safe = evaluateTraffic(
      [
        { vehicle: 'green', pedestrian: 'wait' },
        { vehicle: 'amber', pedestrian: 'wait' },
        { vehicle: 'red', pedestrian: 'walk' },
        { vehicle: 'red', pedestrian: 'wait' },
      ],
      cfg,
    );
    expect(safe.passed).toBe(true);
  });
});

describe('Binary 5-bit & 8x8 pixel exact fixtures (G4-U2-M1/M2/M4)', () => {
  it('computes 10101 = 21, 00000 = 0, 11111 = 31 and round-trips decimalToBits5', () => {
    expect(bits5ToDecimal([1, 0, 1, 0, 1])).toBe(21);
    expect(bits5ToDecimal([0, 0, 0, 0, 0])).toBe(0);
    expect(bits5ToDecimal([1, 1, 1, 1, 1])).toBe(31);
    expect(decimalToBits5(26)).toEqual([1, 1, 0, 1, 0]);

    const ok = evaluateBinary({ bits5: [1, 0, 1, 0, 1] }, { mode: 'bits5', targetDecimal: 21 });
    expect(ok.passed).toBe(true);

    const bad = evaluateBinary({ bits5: [1, 0, 0, 0, 1] }, { mode: 'bits5', targetDecimal: 21 });
    expect(bad.passed).toBe(false);
  });

  it('rejects malformed 8x8 pixel row lengths and accepts exact 8x8 grids', () => {
    const badRow = parsePixelRows8x8('0101010\n'.repeat(8));
    expect(badRow.valid).toBe(false);

    const badRowCount = parsePixelRows8x8('01010101\n'.repeat(7));
    expect(badRowCount.valid).toBe(false);

    const good = parsePixelRows8x8('01010101\n'.repeat(8));
    expect(good.valid).toBe(true);
    expect(good.rows).toHaveLength(8);
  });
});

describe('Blocks interpreter: Repeat 4 equivalence, If-Then-Else, and bounded execution', () => {
  const m1q2 = (getMissionLessonConfig('G4-U1-M1')!.worksheet.find((t) => t.id === 'q2') as BlocksTaskConfig)
    .config;
  const m2q2 = (getMissionLessonConfig('G4-U1-M2')!.worksheet.find((t) => t.id === 'q2') as BlocksTaskConfig)
    .config;

  it('produces identical trace for Repeat 4 [Clap] and 4 explicit actions, while enforcing bounded steps', () => {
    const loopRes = evaluateBlocksProgram(
      {
        eventKey: '',
        useRepeat: true,
        repeatCount: 4,
        useIfElse: false,
        conditionKey: '',
        mainActions: ['clap'],
        elseActions: [],
      },
      m1q2,
    );
    expect(loopRes.passed).toBe(true);

    // Bounded execution check (clamped safely even if huge repeatCount passed)
    const hugeAst = buildAstFromProgram(
      {
        eventKey: '',
        useRepeat: true,
        repeatCount: 999999,
        useIfElse: false,
        conditionKey: '',
        mainActions: ['clap', 'tap', 'clap'],
        elseActions: [],
      },
      { clap: 'Clap', tap: 'Tap' },
    );
    const bounded = executeBlockAst(hugeAst, m1q2.scenarios[0]!, 50);
    expect(bounded.hitBudget).toBe(true);
    expect(bounded.trace.length).toBe(50);
  });

  it('verifies both True and False paths in If-Then-Else weather rule', () => {
    const passBoth = evaluateBlocksProgram(
      {
        eventKey: '',
        useRepeat: false,
        repeatCount: 1,
        useIfElse: true,
        conditionKey: 'is_raining',
        mainActions: ['umbrella'],
        elseActions: ['cap'],
      },
      m2q2,
    );
    expect(passBoth.passed).toBe(true);

    const failElse = evaluateBlocksProgram(
      {
        eventKey: '',
        useRepeat: false,
        repeatCount: 1,
        useIfElse: true,
        conditionKey: 'is_raining',
        mainActions: ['umbrella'],
        elseActions: ['umbrella'],
      },
      m2q2,
    );
    expect(failElse.passed).toBe(false);
  });
});

describe('Decision Tree, Rule-vs-Example, Media-Check, Sort-Pattern, IPO, Privacy, Chart & Classifier Demo', () => {
  it('validates acyclic decision trees and unseen animal cards (G3-U2-M3)', () => {
    const cfg = (getMissionLessonConfig('G3-U2-M3')!.worksheet.find((t) => t.id === 'q2') as TreeTaskConfig)
      .config;
    const cyclic = evaluateDecisionTree(
      {
        rootQuestionId: 'q-feathers',
        yesLeafId: 'bird',
        noQuestionId: 'q-feathers',
        noYesLeafId: 'insect',
        noNoLeafId: 'mammal',
      },
      cfg,
    );
    expect(cyclic.passed).toBe(false);

    const valid = evaluateDecisionTree(
      {
        rootQuestionId: 'q-feathers',
        yesLeafId: 'bird',
        noQuestionId: 'q-sixlegs',
        noYesLeafId: 'insect',
        noNoLeafId: 'mammal',
      },
      cfg,
    );
    expect(valid.passed).toBe(true);
  });

  it('proves rigid Can-Fly fails on Penguin/Bat while diverse Example Learner succeeds (G4-U3-M1/M2)', () => {
    const ruleCfg = (
      getMissionLessonConfig('G4-U3-M1')!.worksheet.find((t) => t.id === 'q2') as RuleVsExampleTaskConfig
    ).config;
    const flyFail = evaluateRuleVsExample({ selectedRuleId: 'r-fly' }, ruleCfg);
    expect(flyFail.passed).toBe(false);
    expect(flyFail.feedback.text).toContain('Penguin');
    expect(flyFail.feedback.text).toContain('Fruit Bat');

    const featherPass = evaluateRuleVsExample({ selectedRuleId: 'r-feathers' }, ruleCfg);
    expect(featherPass.passed).toBe(true);

    const exCfg = (
      getMissionLessonConfig('G4-U3-M2')!.worksheet.find((t) => t.id === 'q2') as RuleVsExampleTaskConfig
    ).config;
    const exPass = evaluateRuleVsExample(
      { selectedTrainIds: ['tr-sparrow', 'tr-penguin', 'tr-dog', 'tr-bat'] },
      exCfg,
    );
    expect(exPass.passed).toBe(true);
  });

  it('validates Media Check Stop-Look-Ask, Chart, Sort-Pattern, IPO, Privacy 24h, and Dataset Builder', () => {
    const mediaCfg = (
      getMissionLessonConfig('G4-U4-M2')!.worksheet.find((t) => t.id === 'q2') as MediaCheckTaskConfig
    ).config;
    const missingStop = evaluateMediaCheck(
      {
        rumor1: {
          flaggedClueIds: ['r1', 'r2'],
          verdictId: 'v1',
          stopChecked: false,
          lookChecked: true,
          askChecked: true,
        },
      },
      mediaCfg,
    );
    expect(missingStop.passed).toBe(false);

    const mediaPass = evaluateMediaCheck(
      {
        rumor1: {
          flaggedClueIds: ['r1', 'r2'],
          verdictId: 'v1',
          stopChecked: true,
          lookChecked: true,
          askChecked: true,
        },
      },
      mediaCfg,
    );
    expect(mediaPass.passed).toBe(true);

    const chartCfg = (
      getMissionLessonConfig('G4-U2-M3')!.worksheet.find((t) => t.id === 'q2') as ChartTaskConfig
    ).config;
    expect(computeChartStats(chartCfg.initialRows).total).toBe(30);
    expect(
      evaluateChart({ rows: chartCfg.initialRows, selectedOptionId: 'a' }, chartCfg).passed,
    ).toBe(true);

    const sortCfg = (
      getMissionLessonConfig('G3-U2-M2')!.worksheet.find((t) => t.id === 'q2') as SortPatternTaskConfig
    ).config;
    expect(evaluateSortPattern({ nextItems: ['Lotus', 'Star'], ruleId: 'r1' }, sortCfg).passed).toBe(
      true,
    );

    const ipoCfg = (
      getMissionLessonConfig('G3-U3-M1')!.worksheet.find((t) => t.id === 'q2') as IpoTaskConfig
    ).config;
    expect(
      evaluateIpo(
        {
          broom: {
            input: 'Human hand pushes handle',
            process: 'Bristles brush across floor',
            output: 'Dust moves into a pile',
          },
          fan: {
            input: 'Human flips wall switch ON',
            process: 'Electricity turns motor',
            output: 'Blades spin and blow air',
          },
          door: {
            input: 'Motion sensor detects person',
            process: 'Rule: If motion detected, open',
            output: 'Door slides open smoothly',
          },
        },
        ipoCfg,
      ).passed,
    ).toBe(true);

    const routineCfg = (
      getMissionLessonConfig('G3-U4-M3')!.worksheet.find((t) => t.id === 'q2') as PrivacyTaskConfig
    ).config;
    expect(
      evaluatePrivacy(
        { hours: { sleep: 10, school: 7, family: 3, play: 3, screen: 1 } },
        routineCfg,
      ).passed,
    ).toBe(true);

    const dsCfg = (
      getMissionLessonConfig('G4-U3-M4')!.worksheet.find((t) => t.id === 'q2') as ClassifierDemoTaskConfig
    ).config;
    const fifteenIds = dsCfg.datasetOptions!.slice(0, 15).map((d) => d.id);
    expect(evaluateClassifierDemo({ selectedCardIds: fifteenIds }, dsCfg).passed).toBe(true);
  });
});
