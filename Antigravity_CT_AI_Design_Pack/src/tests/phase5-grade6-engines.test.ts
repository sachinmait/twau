import { describe, expect, it } from 'vitest';
import { getImplementedMissionIds, getMissionLessonConfig } from '@/data/missions/registry';
import { curriculum, getAllMissions } from '@/features/curriculum/curriculum';
import {
  DEFAULT_CAPSTONE_ANSWER,
  evaluateCapstone,
  generateSyntheticPracticeDataset,
  parseSafeObservationCsv,
} from '@/features/engines/capstone/capstoneEngine';
import { runCapstonePrototype } from '@/features/engines/capstone/capstonePrototype';
import { evaluateFactCheck } from '@/features/engines/factCheck/factCheckEngine';
import { computeWeightedVote, evaluateNeural } from '@/features/engines/neural/neuralEngine';
import {
  convolve3x3,
  EDGE_KERNELS,
  evaluatePixelsEdges,
} from '@/features/engines/pixelsEdges/pixelsEdgesEngine';
import { evaluatePromptEthics } from '@/features/engines/promptEthics/promptEthicsEngine';
import {
  fitToyTextModel,
  predictToyText,
} from '@/features/engines/textClassifier/textClassifierEngine';
import {
  buildBigramTable,
  evaluateTextPredict,
  sampleNextWord,
} from '@/features/engines/textPredict/textPredictEngine';

describe('Phase 5: Complete 59/59 Curriculum Coverage (Grades 3–6, 16 Units)', () => {
  it('registers all 14 Grade 6 missions and 59/59 total missions across Grades 3–6', () => {
    const implemented = new Set(getImplementedMissionIds());
    const allCanonical = getAllMissions();
    expect(allCanonical).toHaveLength(59);
    expect(implemented.size).toBe(59);

    for (const ctx of allCanonical) {
      expect(implemented.has(ctx.mission.id)).toBe(true);
      const cfg = getMissionLessonConfig(ctx.mission.id);
      expect(cfg).not.toBeNull();
      expect(cfg!.worksheet.length).toBeGreaterThanOrEqual(4);
      expect(cfg!.teacher.offlineInstructions.length).toBeGreaterThan(0);
      expect(cfg!.completion.noTimeScore).toBe(true);
    }
  });

  it('preserves Grade 6 50/50 unplugged/plugged annual hour accounting (75h)', () => {
    const g6 = curriculum.grades.find((g) => g.grade === 6)!;
    expect(g6.annualHours).toBe(75);
    expect(g6.pluggedRatio).toBe(0.5);
    const totalPlugged = g6.units.reduce((s, u) => s + u.pluggedMinutes, 0);
    const totalUnplugged = g6.units.reduce((s, u) => s + u.unpluggedMinutes, 0);
    expect(totalPlugged).toBe(2250);
    expect(totalUnplugged).toBe(2250);
  });
});

describe('Phase 5: Numerical Vision Kernel, Weighted Neural Vote, Text ML & 3:1 Next-Word Fixtures', () => {
  it('computes exact 3x3 edge convolution outputs for vertical, horizontal, and outline filters', () => {
    const verticalStripe = [
      [0, 0, 9, 9, 9],
      [0, 0, 9, 9, 9],
      [0, 0, 9, 9, 9],
      [0, 0, 9, 9, 9],
      [0, 0, 9, 9, 9],
    ];
    const vertResp = convolve3x3(verticalStripe, EDGE_KERNELS.vertical.weights);
    expect(vertResp).toEqual([
      [27, 27, 0],
      [27, 27, 0],
      [27, 27, 0],
    ]);

    // Horizontal kernel produces all 0s on a pure vertical stripe!
    const horizOnVert = convolve3x3(verticalStripe, EDGE_KERNELS.horizontal.weights);
    expect(horizOnVert).toEqual([
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]);

    // Center-surround outline on a single bright center pixel -> 4 * 9 = +36
    const dot = [
      [0, 0, 0],
      [0, 9, 0],
      [0, 0, 0],
    ];
    expect(convolve3x3(dot, EDGE_KERNELS.outline.weights)).toEqual([[36]]);

    const pePass = evaluatePixelsEdges(
      { grid: verticalStripe, kernelId: 'vertical', editedAnyPixel: true, selectedOptionId: 'a' },
      {
        initialGrid: verticalStripe,
        defaultKernel: 'vertical',
        requiredKernel: 'vertical',
        requireEdit: true,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
      },
    );
    expect(pePass.passed).toBe(true);
  });

  it('computes exact weighted neural vote sums including negative weights and threshold boundary', () => {
    const offCase = computeWeightedVote(
      [
        { id: 'x1', label: 'A', x: 1, w: 2 },
        { id: 'x2', label: 'B', x: 1, w: 1 },
        { id: 'x3', label: 'C', x: 1, w: -2 },
      ],
      0,
      2,
    );
    expect(offCase.weightedSum).toBe(1);
    expect(offCase.activated).toBe(false);

    const onCase = computeWeightedVote(
      [
        { id: 'x1', label: 'A', x: 1, w: 2 },
        { id: 'x2', label: 'B', x: 1, w: 1 },
        { id: 'x3', label: 'C', x: 0, w: -2 },
      ],
      0,
      3,
    );
    expect(onCase.scoreWithBias).toBe(3);
    expect(onCase.activated).toBe(true);

    const neuralPass = evaluateNeural(
      { values: { a: 1, b: 1 }, weights: { a: 2, b: 1 }, weightAdjusted: true, selectedOptionId: 'a' },
      {
        disclaimer: 'Math model',
        outputPositiveLabel: 'ON',
        outputNegativeLabel: 'OFF',
        inputs: [
          { id: 'a', label: 'A', defaultValue: 1, defaultWeight: 1 },
          { id: 'b', label: 'B', defaultValue: 1, defaultWeight: 1 },
        ],
        bias: 0,
        threshold: 3,
        targetActivated: true,
        minWeightChanged: true,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
      },
    );
    expect(neuralPass.passed).toBe(true);
  });

  it('trains local Naive Bayes text classifier and exposes negation limitation honestly', () => {
    const model = fitToyTextModel([
      { id: '1', text: 'great clear helpful fun', label: 'positive' },
      { id: '2', text: 'awesome smooth easy love', label: 'positive' },
      { id: '3', text: 'slow broken confusing hard', label: 'negative' },
      { id: '4', text: 'frustrating bug boring glitchy', label: 'negative' },
    ]);
    expect(predictToyText(model, 'clear helpful fun').predictedLabel).toBe('positive');
    expect(predictToyText(model, 'slow confusing bug').predictedLabel).toBe('negative');
    // Bag-of-words counterexample: negation flips human meaning, yet positive words trigger positive!
    expect(predictToyText(model, 'not fun not clear not helpful').predictedLabel).toBe('positive');
  });

  it('computes exact 3:1 next-word frequency shares (75% vs 25%) with deterministic seeded sampling', () => {
    const corpus = [
      'The bright sun shines over the garden.',
      'Every morning the sun shines on leaves.',
      'After rain the sun shines warm.',
      'In evening the sun sets behind trees.',
    ];
    const table = buildBigramTable(corpus);
    const afterSun = table.transitions['sun']!;
    expect(afterSun).toEqual([
      { word: 'shines', count: 3, probabilityPercent: 75 },
      { word: 'sets', count: 1, probabilityPercent: 25 },
    ]);

    // Deterministic seeded sampling produces identical output for same seed
    const s1 = sampleNextWord(afterSun, 42);
    const s2 = sampleNextWord(afterSun, 42);
    expect(s1).toEqual(s2);

    const tpPass = evaluateTextPredict(
      {
        selectedContext: 'sun',
        sampleSeed: 135,
        sampledHistory: ['"sun" -> "shines"', '"sun" -> "sets"'],
        selectedOptionId: 'a',
      },
      {
        disclaimer: 'Simplified frequency model',
        corpusSentences: corpus,
        focusWord: 'sun',
        expectedTopWord: 'shines',
        expectedTopPercent: 75,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
      },
    );
    expect(tpPass.passed).toBe(true);
  });
});

describe('Phase 5: Fact-Checker (Insufficient Evidence), Prompt Ethics & Capstone 49/50 + 2/3 Boundaries', () => {
  it('runs configurable capstone prototypes and rejects unrun or stale test results', () => {
    const thresholdAt30 = runCapstonePrototype('threshold-sim', 30, 'paper', true);
    expect(thresholdAt30.cases.map((testCase) => testCase.output)).toEqual([
      'No alert',
      'No alert',
      'Send an alert',
      'Send an alert',
    ]);

    const thresholdAt42 = runCapstonePrototype('threshold-sim', 42, 'paper', true);
    expect(thresholdAt42.cases[2]?.output).toBe('No alert');
    expect(thresholdAt42.cases[3]?.output).toBe('Send an alert');

    const strictTree = runCapstonePrototype('decision-tree', 30, 'paper', true);
    const permissiveTree = runCapstonePrototype('decision-tree', 30, 'paper', false);
    expect(strictTree.cases.find((testCase) => testCase.id === 'dirty-paper')?.output).toBe(
      'Check another sorting route',
    );
    expect(permissiveTree.cases.find((testCase) => testCase.id === 'dirty-paper')?.output).toBe(
      'Sort as paper',
    );

    const classifier = runCapstonePrototype('local-knn', 3, 'paper', true);
    expect(classifier.cases).toHaveLength(6);
    expect(classifier.cases.every((testCase) => testCase.output.length > 0)).toBe(true);

    const config = {
      phase: 'prototype' as const,
      disclaimer: 'Local test',
      prototypeTemplates: [
        { id: 'decision-tree', title: 'Decision tree', summary: 'Rules' },
        { id: 'threshold-sim', title: 'Threshold', summary: 'Cut-off' },
        { id: 'local-knn', title: 'kNN', summary: 'Examples' },
      ],
    };
    const answer = {
      ...DEFAULT_CAPSTONE_ANSWER,
      expectedOutcome: 'I expect paper items to be sorted.',
      actualObservedOutcome: 'The clean paper case was sorted.',
    };
    expect(evaluateCapstone(answer, config).passed).toBe(false);

    const run = runCapstonePrototype(
      answer.prototypeTemplateId as 'decision-tree',
      answer.ruleOrThresholdValue,
      answer.prototypeTargetMaterial,
      answer.prototypeRequireCleanMaterial,
    );
    const tested = { ...answer, prototypeRun: run };
    expect(evaluateCapstone(tested, config).passed).toBe(true);
    expect(
      evaluateCapstone(
        { ...tested, prototypeTargetMaterial: 'plastic' },
        config,
      ).passed,
    ).toBe(false);
  });

  it('accepts Insufficient Evidence verdict where source cards do not resolve claim', () => {
    const res = evaluateFactCheck(
      {
        verdicts: { c1: 'supported', c2: 'insufficient-evidence' },
        citedSources: { c1: 's1', c2: 'none' },
      },
      {
        disclaimer: 'Reviewed sources',
        sources: [{ id: 's1', title: 'Science', origin: 'Book', excerpt: 'Plants use light.' }],
        claims: [
          {
            id: 'c1',
            claimText: 'Plants use light',
            contextTag: 'C1',
            expectedVerdict: 'supported',
            expectedSourceId: 's1',
            explanation: 'S1',
          },
          {
            id: 'c2',
            claimText: '450 trees planted in 1984',
            contextTag: 'C2',
            expectedVerdict: 'insufficient-evidence',
            expectedSourceId: 'none',
            explanation: 'Not in sources',
          },
        ],
      },
    );
    expect(res.passed).toBe(true);
  });

  it('validates structured prompt upgrade, honesty cases, and attribution note', () => {
    const res = evaluatePromptEthics(
      {
        selectedElementIds: ['t1', 'c1', 'a1', 'v1'],
        honestyChoices: { h1: 'a' },
        attributionNote: 'Verified facts in Science Reader p.42; written in my own words.',
      },
      {
        vaguePrompt: 'Write about water.',
        elements: [
          { id: 't1', category: 'task', label: 'Task', isSpecific: true },
          { id: 'c1', category: 'context', label: 'Context', isSpecific: true },
          { id: 'a1', category: 'audience', label: 'Audience', isSpecific: true },
          { id: 'v1', category: 'verify', label: 'Verify', isSpecific: true },
        ],
        honestyCases: [
          {
            id: 'h1',
            scenario: 'Copy AI?',
            options: [{ id: 'a', text: 'Write own words and attribute' }],
            expectedOptionId: 'a',
            explanation: 'Be honest',
          },
        ],
        attributionPlaceholder: 'Note',
      },
    );
    expect(res.passed).toBe(true);
  });

  it('enforces Capstone exact 49 vs 50 real observations, separates synthetic practice, blocks PII/formula CSV, and enforces 2 vs 3 risks', () => {
    // Safe CSV parser blocks PII headers & formula injection
    expect(parseSafeObservationCsv('student_name,category,value\nAsha,Morning,10').ok).toBe(false);
    expect(parseSafeObservationCsv('label,category,value\n=SUM(A1),Morning,10').ok).toBe(false);
    const parsedGood = parseSafeObservationCsv('label,category,value\nBin1,Morning,12\nBin2,Recess,22');
    expect(parsedGood.ok).toBe(true);
    expect(parsedGood.rows).toHaveLength(2);

    // Build 49 real observations -> MUST FAIL unmet criterion (49/50)
    const rows49 = Array.from({ length: 49 }, (_, i) => ({
      id: `r-${i + 1}`,
      label: `Bin-Day-${i + 1}`,
      category: 'Morning',
      metricValue: 10 + (i % 5),
    }));
    const fail49 = evaluateCapstone(
      {
        ...DEFAULT_CAPSTONE_ANSWER,
        realObservations: rows49,
        useSyntheticPractice: false,
        consentDeidentifiedChecked: true,
        sourceMethodNote: 'Counted aggregate hallway bins over 2 weeks.',
      },
      { phase: 'data', disclaimer: 'Real data', minRealObservations: 50 },
    );
    expect(fail49.passed).toBe(false);
    expect(fail49.feedback.text).toMatch(/49 \/ 50/);

    // Synthetic practice mode (50 rows) MUST NOT pass real-data criterion!
    const failSynthetic = evaluateCapstone(
      {
        ...DEFAULT_CAPSTONE_ANSWER,
        realObservations: generateSyntheticPracticeDataset(),
        useSyntheticPractice: true,
        consentDeidentifiedChecked: true,
        sourceMethodNote: 'Practice only',
      },
      { phase: 'data', disclaimer: 'Real data', minRealObservations: 50 },
    );
    expect(failSynthetic.passed).toBe(false);
    expect(failSynthetic.feedback.text).toMatch(/Synthetic Practice Mode/i);

    // 50 real observations + consent + provenance -> PASSES!
    const rows50 = [
      ...rows49,
      { id: 'r-50', label: 'Bin-Day-50', category: 'Recess', metricValue: 18 },
    ];
    const pass50 = evaluateCapstone(
      {
        ...DEFAULT_CAPSTONE_ANSWER,
        realObservations: rows50,
        useSyntheticPractice: false,
        consentDeidentifiedChecked: true,
        sourceMethodNote: 'Counted aggregate hallway bins over 2 weeks with teacher.',
      },
      { phase: 'data', disclaimer: 'Real data', minRealObservations: 50 },
    );
    expect(pass50.passed).toBe(true);

    // Capstone risks: 2 risks FAILS (2/3), 3 complete distinct risks PASSES!
    const twoRisks = [
      { id: 'rk1', risk: 'Dim lighting drops brightness', affectedGroup: 'Hallway bins', mitigation: 'Add manual weekly visual check' },
      { id: 'rk2', risk: 'Color-only red/green cues', affectedGroup: 'Color-blind readers', mitigation: 'Add high-contrast icon + text labels' },
    ];
    const fail2Risks = evaluateCapstone(
      { ...DEFAULT_CAPSTONE_ANSWER, risks: twoRisks },
      { phase: 'risks', disclaimer: 'Risks', minRisks: 3 },
    );
    expect(fail2Risks.passed).toBe(false);
    expect(fail2Risks.feedback.text).toMatch(/2 \/ 3/);

    const pass3Risks = evaluateCapstone(
      {
        ...DEFAULT_CAPSTONE_ANSWER,
        risks: [
          ...twoRisks,
          { id: 'rk3', risk: 'Rainy-day shift in waste weights', affectedGroup: 'Outdoor courtyard', mitigation: 'Teacher reviews outlier alerts before acting' },
        ],
      },
      { phase: 'risks', disclaimer: 'Risks', minRisks: 3 },
    );
    expect(pass3Risks.passed).toBe(true);
  });
});
