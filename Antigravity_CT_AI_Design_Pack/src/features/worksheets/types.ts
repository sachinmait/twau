import type { CompanionId } from '@/features/companions/companions';
import type { BinaryConfig } from '@/features/engines/binary/binaryEngine';
import type { BlocksConfig } from '@/features/engines/blocks/blocksEngine';
import type { CapstoneConfig } from '@/features/engines/capstone/capstoneEngine';
import type { ChartConfig } from '@/features/engines/chart/chartEngine';
import type { ClassifierDemoConfig } from '@/features/engines/classifierDemo/classifierDemoEngine';
import type { DataCleanConfig } from '@/features/engines/dataClean/dataCleanEngine';
import type { EcosystemConfig } from '@/features/engines/ecosystem/ecosystemEngine';
import type { EthicsConfig } from '@/features/engines/ethics/ethicsEngine';
import type { FactCheckConfig } from '@/features/engines/factCheck/factCheckEngine';
import type { GridConfig, GridDirection } from '@/features/engines/grid/gridEngine';
import type { IpoConfig } from '@/features/engines/ipo/ipoEngine';
import type { IrrigationConfig } from '@/features/engines/irrigation/irrigationEngine';
import type { MediaCheckConfig } from '@/features/engines/mediaCheck/mediaCheckEngine';
import type { NeuralConfig } from '@/features/engines/neural/neuralEngine';
import type { PixelsEdgesConfig } from '@/features/engines/pixelsEdges/pixelsEdgesEngine';
import type { PrivacyConfig } from '@/features/engines/privacy/privacyEngine';
import type { PromptEthicsConfig } from '@/features/engines/promptEthics/promptEthicsEngine';
import type { RuleVsExampleConfig } from '@/features/engines/ruleVsExample/ruleVsExampleEngine';
import type { SequenceCard } from '@/features/engines/sequence/sequenceEngine';
import type { SortPatternConfig } from '@/features/engines/sortPattern/sortPatternEngine';
import type { TextClassifierConfig } from '@/features/engines/textClassifier/textClassifierEngine';
import type { TextPredictConfig } from '@/features/engines/textPredict/textPredictEngine';
import type { TrafficConfig } from '@/features/engines/traffic/trafficEngine';
import type { TreeConfig } from '@/features/engines/tree/treeEngine';

export type MissionStepId = 'connect' | 'offline' | 'play' | 'challenge' | 'reflect' | 'artifact';

export interface HintLadder {
  guidingQuestion?: string;
  recall: string;
  highlight: string;
  similarExample?: string;
  workedExample: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
}

export interface ChoiceTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'choice';
  prompt: string;
  options: ChoiceOption[];
  answerId: string;
  hint: string;
  hintLadder?: HintLadder;
  feedback: { correct: string; incorrect: string };
}

export interface ReorderTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'reorder';
  prompt: string;
  cards: SequenceCard[];
  requiresBefore?: [string, string][];
  expectedOrder?: string[];
  allowCycleRotation?: boolean;
  initialOrder?: string[];
  workedOrder: string[];
  hint: string;
  hintLadder?: HintLadder;
  feedback: { correct: string; incorrect: string };
  replayVariant?: {
    label: string;
    prompt: string;
    cards: SequenceCard[];
    requiresBefore?: [string, string][];
    expectedOrder?: string[];
    allowCycleRotation?: boolean;
    initialOrder?: string[];
    workedOrder: string[];
    hint: string;
    feedback: { correct: string; incorrect: string };
  };
}

export interface GridTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'grid';
  prompt: string;
  grid: GridConfig;
  workedCommands: GridDirection[];
  hint: string;
  hintLadder?: HintLadder;
  replayVariant?: {
    label: string;
    prompt: string;
    grid: GridConfig;
    workedCommands: GridDirection[];
    hint: string;
  };
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'match';
  prompt: string;
  pairs: MatchPair[];
  hint: string;
  hintLadder?: HintLadder;
  feedback: { correct: string; incorrect: string };
}

export interface SortPatternTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'sort-pattern';
  prompt: string;
  config: SortPatternConfig;
  hint: string;
  hintLadder?: HintLadder;
  replayVariant?: {
    label: string;
    prompt: string;
    config: SortPatternConfig;
    hint: string;
  };
}

export interface TreeTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'tree';
  prompt: string;
  config: TreeConfig;
  hint: string;
  hintLadder?: HintLadder;
  replayVariant?: {
    label: string;
    prompt: string;
    config: TreeConfig;
    hint: string;
  };
}

export interface IpoTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'ipo';
  prompt: string;
  config: IpoConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface BlocksTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'blocks';
  prompt: string;
  config: BlocksConfig;
  hint: string;
  hintLadder?: HintLadder;
  replayVariant?: {
    label: string;
    prompt: string;
    config: BlocksConfig;
    hint: string;
  };
}

export interface PrivacyTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'privacy';
  prompt: string;
  config: PrivacyConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface TrafficTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'traffic';
  prompt: string;
  config: TrafficConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface BinaryTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'binary';
  prompt: string;
  config: BinaryConfig;
  hint: string;
  hintLadder?: HintLadder;
  replayVariant?: {
    label: string;
    prompt: string;
    config: BinaryConfig;
    hint: string;
  };
}

export interface ChartTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'chart';
  prompt: string;
  config: ChartConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface RuleVsExampleTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'rule-vs-example';
  prompt: string;
  config: RuleVsExampleConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface ClassifierDemoTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'classifier-demo';
  prompt: string;
  config: ClassifierDemoConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface MediaCheckTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'media-check';
  prompt: string;
  config: MediaCheckConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface EcosystemTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'ecosystem';
  prompt: string;
  config: EcosystemConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface IrrigationTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'irrigation';
  prompt: string;
  config: IrrigationConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface DataCleanTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'data-clean';
  prompt: string;
  config: DataCleanConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface ClassifierLabConfig {
  datasetKind: 'sample-fixture' | 'material-objects';
  mode: 'anatomy' | 'train-test' | 'stress-test';
  defaultK: number;
  defaultTrainIds: string[];
  minTrainPerClass: number;
  questionPrompt: string;
  questionOptions: ChoiceOption[];
  expectedOptionId: string;
  disclaimer: string;
}

export interface ClassifierLabAnswer {
  selectedTrainIds: string[];
  k: number;
  hasTrained: boolean;
  hasTested: boolean;
  selectedOptionId: string | null;
  failureNote: string;
}

export interface ClassifierLabTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'classifier-lab';
  prompt: string;
  config: ClassifierLabConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface FairnessLabConfig {
  mode: 'observe-bias' | 'debias-challenge';
  defaultK: number;
  goalAccuracyPercent: number;
  questionPrompt: string;
  questionOptions: ChoiceOption[];
  expectedOptionId: string;
  disclaimer: string;
}

export interface FairnessLabAnswer {
  selectedTrainIds: string[];
  k: number;
  hasEvaluatedBaseline: boolean;
  hasEvaluatedCurrent: boolean;
  hasEvaluatedHoldout: boolean;
  selectedOptionId: string | null;
  limitationNote: string;
}

export interface FairnessLabTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'fairness-lab';
  prompt: string;
  config: FairnessLabConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface EthicsTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'ethics';
  prompt: string;
  config: EthicsConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface PixelsEdgesTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'pixels-edges';
  prompt: string;
  config: PixelsEdgesConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface NeuralTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'neural';
  prompt: string;
  config: NeuralConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface TextClassifierTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'text-classifier';
  prompt: string;
  config: TextClassifierConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface TextPredictTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'text-predict';
  prompt: string;
  config: TextPredictConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface FactCheckTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'fact-check';
  prompt: string;
  config: FactCheckConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface PromptEthicsTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'prompt-ethics';
  prompt: string;
  config: PromptEthicsConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface CapstoneTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'capstone';
  prompt: string;
  config: CapstoneConfig;
  hint: string;
  hintLadder?: HintLadder;
}

export interface ReflectionTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'reflection';
  prompt: string;
  allowedResponse: ('chooseCardsAndReason' | 'shortText' | 'teacherObserved')[];
  starterStems: string[];
  rubric: string[];
  reviewRequired: boolean;
}

export interface FlowchartTemplateOption {
  id: string;
  label: string;
  icon:
    | 'seed'
    | 'soil'
    | 'water'
    | 'sun'
    | 'sprout'
    | 'flower'
    | 'egg'
    | 'larva'
    | 'pupa'
    | 'butterfly'
    | 'glass'
    | 'lemon'
    | 'stir'
    | 'serve'
    | 'step'
    | 'check';
}

export interface ArtifactTaskConfig {
  id: string;
  step: MissionStepId;
  type: 'artifact';
  prompt: string;
  artifactKind:
    | 'sequence-flowchart'
    | 'grid-trace-card'
    | 'waste-sorter-board'
    | 'smart-device-card'
    | 'showcase-poster'
    | 'pixel-postcard'
    | 'dataset-card'
    | 'detective-poster'
    | 'simulation-report'
    | 'data-story-report'
    | 'ml-test-report'
    | 'model-audit-board'
    | 'neural-feature-report'
    | 'ai-verification-report'
    | 'ai-ethics-charter'
    | 'capstone-pitch-board';
  minSteps: number;
  maxSteps: number;
  suggestedSteps: FlowchartTemplateOption[];
  reviewRequired: boolean;
}

export type WorksheetTaskConfig =
  | ChoiceTaskConfig
  | ReorderTaskConfig
  | GridTaskConfig
  | MatchTaskConfig
  | SortPatternTaskConfig
  | TreeTaskConfig
  | IpoTaskConfig
  | BlocksTaskConfig
  | PrivacyTaskConfig
  | TrafficTaskConfig
  | BinaryTaskConfig
  | ChartTaskConfig
  | RuleVsExampleTaskConfig
  | ClassifierDemoTaskConfig
  | MediaCheckTaskConfig
  | EcosystemTaskConfig
  | IrrigationTaskConfig
  | DataCleanTaskConfig
  | ClassifierLabTaskConfig
  | FairnessLabTaskConfig
  | EthicsTaskConfig
  | PixelsEdgesTaskConfig
  | NeuralTaskConfig
  | TextClassifierTaskConfig
  | TextPredictTaskConfig
  | FactCheckTaskConfig
  | PromptEthicsTaskConfig
  | CapstoneTaskConfig
  | ReflectionTaskConfig
  | ArtifactTaskConfig;

export interface TeacherCardConfig {
  materials: string[];
  offlineInstructions: string[];
  expectedSolutions: string[];
  misconceptions: string[];
  differentiation: string[];
  review: string;
  noDeviceOption: string;
}

export interface ConnectConfig {
  story: string;
  priorLink: string;
  predictionQuestion: string;
  predictionOptions: ChoiceOption[];
  predictionNote: string;
}

export interface OfflineRecordConfig {
  summary: string;
  safetyNote: string;
  checklist: string[];
  recordingPrompt: string;
  observationChips: string[];
}

export interface UnderstandSection {
  conceptTitle: string;
  explanation: string;
  everydayExample: string;
  keyRule: string;
}

export interface WorkedExampleStep {
  label: string;
  detail: string;
  whyItWorks: string;
}

export interface WorkedExampleSection {
  title: string;
  summary: string;
  steps: WorkedExampleStep[];
}

export interface MissionLessonConfig {
  missionId: string;
  lessonVersion: number;
  title: string;
  scenario: string;
  objective: string;
  companion: 'Tara' | 'Binni' | 'Kiko' | 'Nila';
  connect: ConnectConfig;
  understand?: UnderstandSection;
  workedExample?: WorkedExampleSection;
  advancedExtension?: string;
  offline: OfflineRecordConfig;
  teacher: TeacherCardConfig;
  worksheet: WorksheetTaskConfig[];
  completion: {
    objectiveTaskIds: string[];
    guidedTaskIds: string[];
    challengeTaskIds: string[];
    requiredArtifactIds: string[];
    humanReviewRequired: boolean;
    assistanceRecorded: boolean;
    noTimeScore: true;
  };
}

export function companionNameToId(name: MissionLessonConfig['companion']): CompanionId {
  return name.toLowerCase() as CompanionId;
}
