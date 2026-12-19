import { useParams } from 'react-router-dom';
import { getMissionLessonConfig } from '@/data/missions/registry';
import { getMissionById } from '@/features/curriculum/curriculum';
import { MissionShell } from '@/features/missions/MissionShell';
import { MissionSkeletonPage } from './MissionSkeletonPage';
import { NotFoundPage } from './NotFoundPage';

export function MissionPage() {
  const { missionId } = useParams();
  const ctx = getMissionById(missionId);
  if (!ctx) {
    return (
      <NotFoundPage
        title="Mission ID not found"
        message="This mission identifier does not match any of the 59 canonical CT Quest missions."
      />
    );
  }

  const lessonConfig = getMissionLessonConfig(ctx.mission.id);
  if (lessonConfig) {
    return <MissionShell ctx={ctx} config={lessonConfig} />;
  }

  return <MissionSkeletonPage />;
}
