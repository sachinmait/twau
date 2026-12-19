import type { EngineId } from '@/features/curriculum/types';

export type FeedbackTone = 'ok' | 'warn' | 'info';

export interface EngineFeedback {
  text: string;
  hintKey?: string;
  tone: FeedbackTone;
}

export interface EngineResult {
  objectiveChecks: Record<string, boolean>;
  feedback: EngineFeedback;
  evidence: Record<string, string | number | boolean>;
  passed: boolean;
}

export interface Engine<TConfig, TState, TAction> {
  id: EngineId;
  init(config: TConfig, seed: number): TState;
  reduce(state: TState, action: TAction): TState;
  evaluate(state: TState, config: TConfig): EngineResult;
  reset(config: TConfig, seed: number): TState;
  serialize(state: TState): unknown;
}
