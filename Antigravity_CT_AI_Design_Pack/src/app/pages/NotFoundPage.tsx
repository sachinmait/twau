import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { curriculum } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';

interface NotFoundPageProps {
  title?: string;
  message?: string;
}

export function NotFoundPage({
  title = 'That trail marker was not found',
  message = 'The grade, unit, or mission address is not in the CT Quest curriculum map. Pick a valid world below to get back on track.',
}: NotFoundPageProps) {
  const { envelope } = useProgress();

  return (
    <section className="card stack-md" aria-labelledby="not-found-heading">
      <div className="meta-row">
        <CompanionAvatar companionId={envelope.preferences.companionId} size={76} />
        <div>
          <h1 id="not-found-heading">{title}</h1>
          <p>{message}</p>
        </div>
      </div>

      <div className="meta-row">
        <Link to="/" className="btn btn-primary">
          <Compass size={18} aria-hidden="true" />
          <span>Back to Quest Trail</span>
        </Link>
        {curriculum.grades.map((g) => (
          <Link key={g.grade} to={`/grade/${g.grade}`} className="btn btn-secondary">
            Grade {g.grade}
          </Link>
        ))}
      </div>
    </section>
  );
}
