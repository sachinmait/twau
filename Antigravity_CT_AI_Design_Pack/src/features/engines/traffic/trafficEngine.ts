import type { EngineResult } from '@/features/engines/types';

export type VehicleLight = 'green' | 'amber' | 'red';
export type PedestrianLight = 'wait' | 'walk';

export interface TrafficPhase {
  vehicle: VehicleLight;
  pedestrian: PedestrianLight;
}

export interface TrafficConfig {
  /** Conceptual classroom simulator phases learners arrange/configure */
  requiredPhasesCount: number;
  disclaimer: string;
}

export interface TrafficSimulationResult {
  safe: boolean;
  conflictPhaseIndex: number | null;
  reachesSafeWalk: boolean;
  includesAmberBeforeRed: boolean;
  returnsToSafeWait: boolean;
  log: string[];
}

export function isTrafficPhaseConflict(phase: TrafficPhase): boolean {
  // Prohibits simultaneous pedestrian WALK with vehicle GREEN or AMBER!
  return phase.pedestrian === 'walk' && phase.vehicle !== 'red';
}

export function simulateTrafficPhases(phases: TrafficPhase[]): TrafficSimulationResult {
  const log: string[] = [];
  let conflictPhaseIndex: number | null = null;
  let reachesSafeWalk = false;
  let includesAmberBeforeRed = false;
  let returnsToSafeWait = false;

  for (let i = 0; i < phases.length; i += 1) {
    const p = phases[i]!;
    const prev = i > 0 ? phases[i - 1] : null;

    if (isTrafficPhaseConflict(p)) {
      conflictPhaseIndex = i;
      log.push(
        `Phase ${i + 1}: UNSAFE CONFLICT — Vehicles ${p.vehicle.toUpperCase()} while Pedestrians WALK!`,
      );
      break;
    }

    log.push(
      `Phase ${i + 1}: Vehicles ${p.vehicle.toUpperCase()} · Pedestrians ${p.pedestrian.toUpperCase()} (safe)`,
    );

    if (prev && prev.vehicle === 'green' && p.vehicle === 'amber') {
      const next = phases[i + 1];
      if (next && next.vehicle === 'red') {
        includesAmberBeforeRed = true;
      }
    }

    if (p.vehicle === 'red' && p.pedestrian === 'walk') {
      reachesSafeWalk = true;
    }

    if (reachesSafeWalk && p.pedestrian === 'wait') {
      returnsToSafeWait = true;
    }
  }

  return {
    safe: conflictPhaseIndex === null,
    conflictPhaseIndex,
    reachesSafeWalk,
    includesAmberBeforeRed,
    returnsToSafeWait,
    log,
  };
}

export function evaluateTraffic(
  phases: TrafficPhase[],
  config: TrafficConfig,
): EngineResult {
  if (phases.length < config.requiredPhasesCount) {
    return {
      objectiveChecks: { noConflict: false, safeTransition: false, pedestrianWalked: false },
      feedback: {
        text: `Configure all ${config.requiredPhasesCount} crossing phases before running the safety check.`,
        tone: 'warn',
      },
      evidence: { phasesCount: phases.length },
      passed: false,
    };
  }

  const sim = simulateTrafficPhases(phases);

  if (!sim.safe) {
    return {
      objectiveChecks: { noConflict: false, safeTransition: false, pedestrianWalked: false },
      feedback: {
        text: `Safety conflict at Phase ${(sim.conflictPhaseIndex ?? 0) + 1}! Pedestrians may WALK ONLY when vehicles have a RED stop light.`,
        tone: 'warn',
      },
      evidence: { conflictPhase: (sim.conflictPhaseIndex ?? 0) + 1 },
      passed: false,
    };
  }

  if (!sim.includesAmberBeforeRed) {
    return {
      objectiveChecks: { noConflict: true, safeTransition: false, pedestrianWalked: sim.reachesSafeWalk },
      feedback: {
        text: 'Add a safe AMBER warning phase between GREEN and RED so vehicles have time to slow down safely.',
        tone: 'warn',
      },
      evidence: { includesAmberBeforeRed: false },
      passed: false,
    };
  }

  if (!sim.reachesSafeWalk) {
    return {
      objectiveChecks: { noConflict: true, safeTransition: true, pedestrianWalked: false },
      feedback: {
        text: 'When a pedestrian presses the crossing button, include a safe phase where vehicles are RED and pedestrians can WALK.',
        tone: 'warn',
      },
      evidence: { reachesSafeWalk: false },
      passed: false,
    };
  }

  if (!sim.returnsToSafeWait) {
    return {
      objectiveChecks: { noConflict: true, safeTransition: true, pedestrianWalked: true },
      feedback: {
        text: 'Finish with a safe transition returning Pedestrians to WAIT before vehicles move again.',
        tone: 'warn',
      },
      evidence: { returnsToSafeWait: false },
      passed: false,
    };
  }

  return {
    objectiveChecks: { noConflict: true, safeTransition: true, pedestrianWalked: true },
    feedback: {
      text: 'All crossing safety tests passed: Green → Amber → Red + Walk → Wait, with zero conflicting signals!',
      tone: 'ok',
    },
    evidence: { phasesCount: phases.length, safe: true },
    passed: true,
  };
}
