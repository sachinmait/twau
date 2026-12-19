import { curriculum } from '@/features/curriculum/curriculum';
import type { MissionProgress } from '@/features/curriculum/types';

export interface UnitStampSpec {
  unitId: string;
  grade: 3 | 4 | 5 | 6;
  stampTitle: string;
  criteria: string;
}

export const UNIT_STAMPS: Record<string, UnitStampSpec> = {
  '3.1': {
    unitId: '3.1',
    grade: 3,
    stampTitle: 'Sequence Solver',
    criteria: 'Complete all 4 Unit 3.1 missions and compose your 6-step nature flowchart.',
  },
  '3.2': {
    unitId: '3.2',
    grade: 3,
    stampTitle: 'Pattern & Tree Explorer',
    criteria: 'Complete all 4 Unit 3.2 sorting, pattern, and decision-tree missions.',
  },
  '3.3': {
    unitId: '3.3',
    grade: 3,
    stampTitle: 'Sensor Spotter',
    criteria: 'Complete all 4 Unit 3.3 IPO, visual block, and smart device missions.',
  },
  '3.4': {
    unitId: '3.4',
    grade: 3,
    stampTitle: 'Kind Digital Explorer',
    criteria: 'Complete all 4 Unit 3.4 safety, machine boundaries, and showcase missions.',
  },
  '4.1': {
    unitId: '4.1',
    grade: 4,
    stampTitle: 'Rule & Loop Builder',
    criteria: 'Complete all 4 Unit 4.1 loop, conditional, and traffic simulator missions.',
  },
  '4.2': {
    unitId: '4.2',
    grade: 4,
    stampTitle: 'Binary & Pixel Encoder',
    criteria: 'Complete all 4 Unit 4.2 binary, pixel art, chart, and postcard missions.',
  },
  '4.3': {
    unitId: '4.3',
    grade: 4,
    stampTitle: 'Example Investigator',
    criteria: 'Complete all 4 Unit 4.3 rule-vs-example and dataset builder missions.',
  },
  '4.4': {
    unitId: '4.4',
    grade: 4,
    stampTitle: 'Digital Detective',
    criteria: 'Complete all 4 Unit 4.4 media verification and kindness missions.',
  },
  '5.1': {
    unitId: '5.1',
    grade: 5,
    stampTitle: 'System Simulator',
    criteria: 'Complete all 3 Unit 5.1 coordinate and drip-irrigation simulation missions.',
  },
  '5.2': {
    unitId: '5.2',
    grade: 5,
    stampTitle: 'Data Detective',
    criteria: 'Complete all 3 Unit 5.2 audit, cleaning, and data storytelling missions.',
  },
  '5.3': {
    unitId: '5.3',
    grade: 5,
    stampTitle: 'Model Tester',
    criteria: 'Complete all 3 Unit 5.3 local classifier training and stress-test missions.',
  },
  '5.4': {
    unitId: '5.4',
    grade: 5,
    stampTitle: 'Fairness Auditor',
    criteria: 'Complete all 4 Unit 5.4 algorithmic bias and model audit missions.',
  },
  '6.1': {
    unitId: '6.1',
    grade: 6,
    stampTitle: 'Layer Explorer',
    criteria: 'Complete all 3 Unit 6.1 edge filter, weighted vote, and text ML missions.',
  },
  '6.2': {
    unitId: '6.2',
    grade: 6,
    stampTitle: 'Critical AI Checker',
    criteria: 'Complete all 3 Unit 6.2 next-word, fact-check, and prompt ethics missions.',
  },
  '6.3': {
    unitId: '6.3',
    grade: 6,
    stampTitle: 'Ethical Designer',
    criteria: 'Complete all 3 Unit 6.3 data trail, debate, and AI charter missions.',
  },
  '6.4': {
    unitId: '6.4',
    grade: 6,
    stampTitle: 'Community AI Innovator',
    criteria: 'Complete all 5 Unit 6.4 Community Capstone phases and review.',
  },
};

export interface UnitStampStatus {
  spec: UnitStampSpec;
  completedMissions: number;
  totalMissions: number;
  earned: boolean;
}

export function evaluateUnitStamps(
  progress: Record<string, MissionProgress>,
): UnitStampStatus[] {
  const result: UnitStampStatus[] = [];
  for (const grade of curriculum.grades) {
    for (const unit of grade.units) {
      const spec = UNIT_STAMPS[unit.id];
      if (!spec) continue;
      const completed = unit.missions.filter((m) => {
        const entry = progress[m.id];
        return (
          entry &&
          (entry.status === 'digital-complete' ||
            entry.status === 'artifact-pending' ||
            entry.status === 'reviewed')
        );
      }).length;
      result.push({
        spec,
        completedMissions: completed,
        totalMissions: unit.missions.length,
        earned: completed === unit.missions.length && unit.missions.length > 0,
      });
    }
  }
  return result;
}
