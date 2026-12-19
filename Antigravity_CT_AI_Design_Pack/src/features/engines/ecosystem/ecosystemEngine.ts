import type { EngineResult } from '@/features/engines/types';

export interface EcosystemActor {
  id: string;
  name: string;
  role: 'producer' | 'primary' | 'secondary' | 'top';
  targetX: number;
  targetY: number;
}

export interface EcosystemConfig {
  gridSize: number;
  coordinateNote: string;
  actors: EcosystemActor[];
  /** Teacher-reviewed energy flow order: [fromId, toId] showing energy flowing from food -> eater */
  expectedEnergyChain: string[];
  feedback?: { correct?: string; incorrect?: string };
}

export interface EcosystemAnswer {
  positions: Record<string, { x: number; y: number }>;
  energyOrder: string[];
}

export function evaluateEcosystem(
  answer: EcosystemAnswer,
  config: EcosystemConfig,
): EngineResult {
  let coordsCorrect = 0;
  let firstCoordError = '';

  for (const actor of config.actors) {
    const pos = answer.positions[actor.id];
    if (pos && pos.x === actor.targetX && pos.y === actor.targetY) {
      coordsCorrect += 1;
    } else if (!firstCoordError) {
      firstCoordError = `Place ${actor.name} at coordinate (${actor.targetX}, ${actor.targetY}) (currently ${pos ? `(${pos.x}, ${pos.y})` : 'unset'}).`;
    }
  }

  const chainMatch =
    answer.energyOrder.length === config.expectedEnergyChain.length &&
    config.expectedEnergyChain.every((id, idx) => answer.energyOrder[idx] === id);

  if (coordsCorrect < config.actors.length) {
    return {
      objectiveChecks: { coordinatesAccurate: false, energyFlowAccurate: chainMatch },
      feedback: { text: firstCoordError, tone: 'warn' },
      evidence: { coordsCorrect, totalActors: config.actors.length, chainMatch },
      passed: false,
    };
  }

  if (!chainMatch) {
    return {
      objectiveChecks: { coordinatesAccurate: true, energyFlowAccurate: false },
      feedback: {
        text: 'Coordinates match! Now check the energy-flow arrows: in science food chains, arrows point FROM the food source TO the organism that receives energy (Producer → Primary → Secondary → Top).',
        tone: 'warn',
      },
      evidence: { coordsCorrect, totalActors: config.actors.length, chainMatch: false },
      passed: false,
    };
  }

  return {
    objectiveChecks: { coordinatesAccurate: true, energyFlowAccurate: true },
    feedback: {
      text:
        config.feedback?.correct ??
        'All X/Y coordinates and food-chain energy-flow arrows verified accurately!',
      tone: 'ok',
    },
    evidence: {
      coordsCorrect,
      totalActors: config.actors.length,
      energyChain: answer.energyOrder.join(' -> '),
    },
    passed: true,
  };
}
