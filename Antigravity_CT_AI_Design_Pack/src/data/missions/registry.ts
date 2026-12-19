import g3u1m1 from '@/data/missions/g3/u1/G3-U1-M1.json';
import g3u1m2 from '@/data/missions/g3/u1/G3-U1-M2.json';
import g3u1m3 from '@/data/missions/g3/u1/G3-U1-M3.json';
import g3u1m4 from '@/data/missions/g3/u1/G3-U1-M4.json';
import g3u2m1 from '@/data/missions/g3/u2/G3-U2-M1.json';
import g3u2m2 from '@/data/missions/g3/u2/G3-U2-M2.json';
import g3u2m3 from '@/data/missions/g3/u2/G3-U2-M3.json';
import g3u2m4 from '@/data/missions/g3/u2/G3-U2-M4.json';
import g3u3m1 from '@/data/missions/g3/u3/G3-U3-M1.json';
import g3u3m2 from '@/data/missions/g3/u3/G3-U3-M2.json';
import g3u3m3 from '@/data/missions/g3/u3/G3-U3-M3.json';
import g3u3m4 from '@/data/missions/g3/u3/G3-U3-M4.json';
import g3u4m1 from '@/data/missions/g3/u4/G3-U4-M1.json';
import g3u4m2 from '@/data/missions/g3/u4/G3-U4-M2.json';
import g3u4m3 from '@/data/missions/g3/u4/G3-U4-M3.json';
import g3u4m4 from '@/data/missions/g3/u4/G3-U4-M4.json';
import g4u1m1 from '@/data/missions/g4/u1/G4-U1-M1.json';
import g4u1m2 from '@/data/missions/g4/u1/G4-U1-M2.json';
import g4u1m3 from '@/data/missions/g4/u1/G4-U1-M3.json';
import g4u1m4 from '@/data/missions/g4/u1/G4-U1-M4.json';
import g4u2m1 from '@/data/missions/g4/u2/G4-U2-M1.json';
import g4u2m2 from '@/data/missions/g4/u2/G4-U2-M2.json';
import g4u2m3 from '@/data/missions/g4/u2/G4-U2-M3.json';
import g4u2m4 from '@/data/missions/g4/u2/G4-U2-M4.json';
import g4u3m1 from '@/data/missions/g4/u3/G4-U3-M1.json';
import g4u3m2 from '@/data/missions/g4/u3/G4-U3-M2.json';
import g4u3m3 from '@/data/missions/g4/u3/G4-U3-M3.json';
import g4u3m4 from '@/data/missions/g4/u3/G4-U3-M4.json';
import g4u4m1 from '@/data/missions/g4/u4/G4-U4-M1.json';
import g4u4m2 from '@/data/missions/g4/u4/G4-U4-M2.json';
import g4u4m3 from '@/data/missions/g4/u4/G4-U4-M3.json';
import g4u4m4 from '@/data/missions/g4/u4/G4-U4-M4.json';
import g5u1m1 from '@/data/missions/g5/u1/G5-U1-M1.json';
import g5u1m2 from '@/data/missions/g5/u1/G5-U1-M2.json';
import g5u1m3 from '@/data/missions/g5/u1/G5-U1-M3.json';
import g5u2m1 from '@/data/missions/g5/u2/G5-U2-M1.json';
import g5u2m2 from '@/data/missions/g5/u2/G5-U2-M2.json';
import g5u2m3 from '@/data/missions/g5/u2/G5-U2-M3.json';
import g5u3m1 from '@/data/missions/g5/u3/G5-U3-M1.json';
import g5u3m2 from '@/data/missions/g5/u3/G5-U3-M2.json';
import g5u3m3 from '@/data/missions/g5/u3/G5-U3-M3.json';
import g5u4m1 from '@/data/missions/g5/u4/G5-U4-M1.json';
import g5u4m2 from '@/data/missions/g5/u4/G5-U4-M2.json';
import g5u4m3 from '@/data/missions/g5/u4/G5-U4-M3.json';
import g5u4m4 from '@/data/missions/g5/u4/G5-U4-M4.json';
import g6u1m1 from '@/data/missions/g6/u1/G6-U1-M1.json';
import g6u1m2 from '@/data/missions/g6/u1/G6-U1-M2.json';
import g6u1m3 from '@/data/missions/g6/u1/G6-U1-M3.json';
import g6u2m1 from '@/data/missions/g6/u2/G6-U2-M1.json';
import g6u2m2 from '@/data/missions/g6/u2/G6-U2-M2.json';
import g6u2m3 from '@/data/missions/g6/u2/G6-U2-M3.json';
import g6u3m1 from '@/data/missions/g6/u3/G6-U3-M1.json';
import g6u3m2 from '@/data/missions/g6/u3/G6-U3-M2.json';
import g6u3m3 from '@/data/missions/g6/u3/G6-U3-M3.json';
import g6u4m1 from '@/data/missions/g6/u4/G6-U4-M1.json';
import g6u4m2 from '@/data/missions/g6/u4/G6-U4-M2.json';
import g6u4m3 from '@/data/missions/g6/u4/G6-U4-M3.json';
import g6u4m4 from '@/data/missions/g6/u4/G6-U4-M4.json';
import g6u4m5 from '@/data/missions/g6/u4/G6-U4-M5.json';
import type { MissionLessonConfig } from '@/features/worksheets/types';

const LESSON_CONFIGS: Record<string, MissionLessonConfig> = {
  'G3-U1-M1': g3u1m1 as MissionLessonConfig,
  'G3-U1-M2': g3u1m2 as MissionLessonConfig,
  'G3-U1-M3': g3u1m3 as MissionLessonConfig,
  'G3-U1-M4': g3u1m4 as MissionLessonConfig,
  'G3-U2-M1': g3u2m1 as MissionLessonConfig,
  'G3-U2-M2': g3u2m2 as MissionLessonConfig,
  'G3-U2-M3': g3u2m3 as MissionLessonConfig,
  'G3-U2-M4': g3u2m4 as MissionLessonConfig,
  'G3-U3-M1': g3u3m1 as MissionLessonConfig,
  'G3-U3-M2': g3u3m2 as MissionLessonConfig,
  'G3-U3-M3': g3u3m3 as MissionLessonConfig,
  'G3-U3-M4': g3u3m4 as MissionLessonConfig,
  'G3-U4-M1': g3u4m1 as MissionLessonConfig,
  'G3-U4-M2': g3u4m2 as MissionLessonConfig,
  'G3-U4-M3': g3u4m3 as MissionLessonConfig,
  'G3-U4-M4': g3u4m4 as MissionLessonConfig,
  'G4-U1-M1': g4u1m1 as MissionLessonConfig,
  'G4-U1-M2': g4u1m2 as MissionLessonConfig,
  'G4-U1-M3': g4u1m3 as MissionLessonConfig,
  'G4-U1-M4': g4u1m4 as MissionLessonConfig,
  'G4-U2-M1': g4u2m1 as MissionLessonConfig,
  'G4-U2-M2': g4u2m2 as MissionLessonConfig,
  'G4-U2-M3': g4u2m3 as MissionLessonConfig,
  'G4-U2-M4': g4u2m4 as MissionLessonConfig,
  'G4-U3-M1': g4u3m1 as MissionLessonConfig,
  'G4-U3-M2': g4u3m2 as MissionLessonConfig,
  'G4-U3-M3': g4u3m3 as MissionLessonConfig,
  'G4-U3-M4': g4u3m4 as MissionLessonConfig,
  'G4-U4-M1': g4u4m1 as MissionLessonConfig,
  'G4-U4-M2': g4u4m2 as MissionLessonConfig,
  'G4-U4-M3': g4u4m3 as MissionLessonConfig,
  'G4-U4-M4': g4u4m4 as MissionLessonConfig,
  'G5-U1-M1': g5u1m1 as MissionLessonConfig,
  'G5-U1-M2': g5u1m2 as MissionLessonConfig,
  'G5-U1-M3': g5u1m3 as MissionLessonConfig,
  'G5-U2-M1': g5u2m1 as MissionLessonConfig,
  'G5-U2-M2': g5u2m2 as MissionLessonConfig,
  'G5-U2-M3': g5u2m3 as MissionLessonConfig,
  'G5-U3-M1': g5u3m1 as MissionLessonConfig,
  'G5-U3-M2': g5u3m2 as MissionLessonConfig,
  'G5-U3-M3': g5u3m3 as MissionLessonConfig,
  'G5-U4-M1': g5u4m1 as MissionLessonConfig,
  'G5-U4-M2': g5u4m2 as MissionLessonConfig,
  'G5-U4-M3': g5u4m3 as MissionLessonConfig,
  'G5-U4-M4': g5u4m4 as MissionLessonConfig,
  'G6-U1-M1': g6u1m1 as MissionLessonConfig,
  'G6-U1-M2': g6u1m2 as MissionLessonConfig,
  'G6-U1-M3': g6u1m3 as MissionLessonConfig,
  'G6-U2-M1': g6u2m1 as MissionLessonConfig,
  'G6-U2-M2': g6u2m2 as MissionLessonConfig,
  'G6-U2-M3': g6u2m3 as MissionLessonConfig,
  'G6-U3-M1': g6u3m1 as MissionLessonConfig,
  'G6-U3-M2': g6u3m2 as MissionLessonConfig,
  'G6-U3-M3': g6u3m3 as MissionLessonConfig,
  'G6-U4-M1': g6u4m1 as MissionLessonConfig,
  'G6-U4-M2': g6u4m2 as MissionLessonConfig,
  'G6-U4-M3': g6u4m3 as MissionLessonConfig,
  'G6-U4-M4': g6u4m4 as MissionLessonConfig,
  'G6-U4-M5': g6u4m5 as MissionLessonConfig,
};

export function getMissionLessonConfig(missionId: string): MissionLessonConfig | null {
  return LESSON_CONFIGS[missionId] ?? null;
}

export function getImplementedMissionIds(): string[] {
  return Object.keys(LESSON_CONFIGS);
}

export function getAllImplementedConfigs(): MissionLessonConfig[] {
  return Object.values(LESSON_CONFIGS);
}
