import binniSvg from '@/assets/companions/binni.svg';
import kikoSvg from '@/assets/companions/kiko.svg';
import nilaSvg from '@/assets/companions/nila.svg';
import taraSvg from '@/assets/companions/tara.svg';

export type CompanionId = 'tara' | 'binni' | 'kiko' | 'nila';

export type MentorExpression =
  | 'explaining'
  | 'thinking'
  | 'demonstrating'
  | 'hint'
  | 'recognising'
  | 'encouraging';

export type MentorPedagogicalRole =
  | 'concept'
  | 'activity'
  | 'problem-solving'
  | 'reflection';

export interface CompanionProfile {
  id: CompanionId;
  name: string;
  species: string;
  mentorTitle: string;
  pedagogicalRole: MentorPedagogicalRole;
  role: string;
  responsibility: string;
  avatarSrc: string;
  avatarAlt: string;
  homeGreeting: string;
  missionTip: string;
  accentColor: string;
  paleColor: string;
}

export const COMPANIONS: Record<CompanionId, CompanionProfile> = {
  tara: {
    id: 'tara',
    name: 'Tara',
    species: 'Curious Myna',
    mentorTitle: 'The Concept Mentor',
    pedagogicalRole: 'concept',
    role: 'Introduces concepts through familiar situations, observations and questions.',
    responsibility: 'Discover and Understand stages: activates prior knowledge and explains core ideas simply.',
    avatarSrc: taraSvg,
    avatarAlt: 'Tara, the Concept Mentor myna with a golden beak, indigo wings and an explorer satchel.',
    homeGreeting: 'Choose a grade below to begin. Before you test an idea, look closely at the situation and make a prediction.',
    missionTip: 'Read the example carefully and predict what will happen before running your steps.',
    accentColor: '#174EA6',
    paleColor: '#E7F0FF',
  },
  binni: {
    id: 'binni',
    name: 'Binni',
    species: 'Inventive Elephant',
    mentorTitle: 'The Activity Mentor',
    pedagogicalRole: 'activity',
    role: 'Demonstrates worked examples, gives clear instructions and guides practical experiments.',
    responsibility: 'Watch and Learn and Guided Practice stages: models each step before you try it yourself.',
    avatarSrc: binniSvg,
    avatarAlt: 'Binni, the Activity Mentor elephant holding a green field notebook.',
    homeGreeting: 'Every task can be broken into smaller steps. Choose a grade below to watch a worked example and practise.',
    missionTip: 'Watch how each step works in the worked example, then apply the same method one step at a time.',
    accentColor: '#66418A',
    paleColor: '#F0E8F8',
  },
  kiko: {
    id: 'kiko',
    name: 'Kiko',
    species: 'Clever Turtle',
    mentorTitle: 'The Problem-Solving Mentor',
    pedagogicalRole: 'problem-solving',
    role: 'Provides progressive hints, helps locate mistakes and builds debugging habits.',
    responsibility: 'Independent Challenge and Remediation stages: guides you calmly when an answer does not work as expected.',
    avatarSrc: kikoSvg,
    avatarAlt: 'Kiko, the Problem-Solving Mentor turtle with a mint shell and a coral scarf.',
    homeGreeting: 'Take your time. Test your solution, inspect any mistake calmly and use Need Help if you get stuck.',
    missionTip: 'When a result looks unexpected, trace one step backwards to find where the rule changed.',
    accentColor: '#176B4D',
    paleColor: '#E5F4E9',
  },
  nila: {
    id: 'nila',
    name: 'Nila',
    species: 'Observant Firefly',
    mentorTitle: 'The Reflection Mentor',
    pedagogicalRole: 'reflection',
    role: 'Encourages clear reasoning, evaluates understanding and introduces responsible technology practices.',
    responsibility: 'Reflect, Create and Progress stages: checks evidence, ethics and readiness for the next topic.',
    avatarSrc: nilaSvg,
    avatarAlt: 'Nila, the Reflection Mentor firefly with a warm lantern glow and a small lens.',
    homeGreeting: 'Good investigators check their evidence, explain their reasoning and think about how technology affects people.',
    missionTip: 'Check who or what might be missing from your test cases before trusting a result.',
    accentColor: '#006A70',
    paleColor: '#E1F4F3',
  },
};

export const COMPANION_LIST: CompanionProfile[] = [
  COMPANIONS.tara,
  COMPANIONS.binni,
  COMPANIONS.kiko,
  COMPANIONS.nila,
];

/**
 * Returns the pedagogically responsible mentor for each stage of the self-learning cycle.
 */
export function getStageMentor(
  stage: 'discover' | 'understand' | 'watch' | 'practice' | 'challenge' | 'remediate' | 'reflect' | 'artifact' | 'progress',
): CompanionProfile {
  switch (stage) {
    case 'discover':
    case 'understand':
      return COMPANIONS.tara;
    case 'watch':
    case 'practice':
      return COMPANIONS.binni;
    case 'challenge':
    case 'remediate':
      return COMPANIONS.kiko;
    case 'reflect':
    case 'artifact':
    case 'progress':
      return COMPANIONS.nila;
  }
}

export const EXPRESSION_LABELS: Record<MentorExpression, string> = {
  explaining: 'Explaining',
  thinking: 'Thinking',
  demonstrating: 'Demonstrating',
  hint: 'Offering a hint',
  recognising: 'Recognising understanding',
  encouraging: 'Encouraging another attempt',
};

export function getGradeCompanionLine(companionId: CompanionId, grade: 3 | 4 | 5 | 6): string {
  const byGrade: Record<CompanionId, Record<3 | 4 | 5 | 6, string>> = {
    tara: {
      3: 'Look at the everyday situation first. Predict what should happen next.',
      4: 'Compare the pattern with the rule. A single exception tells us something important.',
      5: 'Identify which variables change and which remain fixed before drawing a conclusion.',
      6: 'Examine the evidence and verify the source before accepting any claim.',
    },
    binni: {
      3: 'Follow one clear step at a time. Check the worked example before trying your own.',
      4: 'Look for repeated steps you can group into loops, or encode clearly with bits.',
      5: 'Keep your observation table tidy and inspect unusual numbers before cleaning them.',
      6: 'Record your problem, dataset summary and prototype test outcomes clearly.',
    },
    kiko: {
      3: 'If the order does not work, check which step must happen earlier.',
      4: 'Test both the TRUE and FALSE branches and check for unsafe signal combinations.',
      5: 'Inspect the confusion table to see which examples were misclassified and why.',
      6: 'Test edge cases deliberately and place clear human review checkpoints.',
    },
    nila: {
      3: 'Machines follow rules; they do not have feelings. Keep personal details private.',
      4: 'Use Stop, Look, Ask. Visual oddities are clues to investigate, not final proof.',
      5: 'Check which groups or conditions are underrepresented before trusting an accuracy score.',
      6: 'Weigh automation benefits against real-world risks and keep humans accountable.',
    },
  };
  return byGrade[companionId][grade];
}
