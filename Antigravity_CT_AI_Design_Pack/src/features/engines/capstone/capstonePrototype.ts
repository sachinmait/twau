import { fitKnn, predictKnn } from '@/features/ml/knn';
import { MATERIAL_SPECIMENS, toLabeledVector } from '@/features/ml/localObjectDatasets';

export type PrototypeTemplateId = 'decision-tree' | 'threshold-sim' | 'local-knn';

export interface PrototypeTestCase {
  id: string;
  label: string;
  input: string;
  output: string;
  expectedLabel?: string;
  correct?: boolean;
}

export interface PrototypeTestRun {
  templateId: PrototypeTemplateId;
  parameter: number;
  targetMaterial: 'paper' | 'plastic';
  requireCleanMaterial: boolean;
  cases: PrototypeTestCase[];
}

export function runCapstonePrototype(
  templateId: PrototypeTemplateId,
  parameter: number,
  targetMaterial: 'paper' | 'plastic',
  requireCleanMaterial: boolean,
): PrototypeTestRun {
  if (templateId === 'decision-tree') {
    const cases = [
      { id: 'clean-paper', label: 'Clean paper', material: 'paper', clean: true },
      { id: 'clean-plastic', label: 'Clean plastic', material: 'plastic', clean: true },
      { id: 'dirty-paper', label: 'Soiled paper', material: 'paper', clean: false },
      { id: 'soiled-plastic', label: 'Soiled plastic', material: 'plastic', clean: false },
    ].map((testCase) => {
      const accepted =
        testCase.material === targetMaterial &&
        (!requireCleanMaterial || testCase.clean);
      return {
        id: testCase.id,
        label: testCase.label,
        input: `${testCase.material}; ${testCase.clean ? 'clean' : 'soiled'}`,
        output: accepted ? `Sort as ${targetMaterial}` : 'Check another sorting route',
      };
    });

    return {
      templateId,
      parameter: 0,
      targetMaterial,
      requireCleanMaterial,
      cases,
    };
  }

  if (templateId === 'threshold-sim') {
    const threshold = Math.max(1, Math.min(100, Math.round(parameter)));
    const cases = [18, 29, 30, 42].map((reading) => ({
      id: `reading-${reading}`,
      label: `${reading} items`,
      input: `Daily item count: ${reading}`,
      output: reading >= threshold ? 'Send an alert' : 'No alert',
    }));

    return {
      templateId,
      parameter: threshold,
      targetMaterial,
      requireCleanMaterial,
      cases,
    };
  }

  const train = MATERIAL_SPECIMENS.filter((specimen) => specimen.split === 'train').map(
    toLabeledVector,
  );
  const test = MATERIAL_SPECIMENS.filter((specimen) => specimen.split === 'test');
  const model = fitKnn(train, parameter);
  const cases = test.map((specimen) => {
    const prediction = predictKnn(model, specimen.id, specimen.x);
    return {
      id: specimen.id,
      label: specimen.title,
      input: `${specimen.featureSummary.luminance} brightness · ${specimen.featureSummary.edgeDensity} edge detail`,
      output: prediction.predictedLabel,
      expectedLabel: specimen.label,
      correct: prediction.predictedLabel === specimen.label,
    };
  });

  return {
    templateId,
    parameter: model.k,
    targetMaterial,
    requireCleanMaterial,
    cases,
  };
}
