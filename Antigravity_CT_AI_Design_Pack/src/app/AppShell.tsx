import { useEffect, type ReactNode } from 'react';
import { BookOpen, Compass, FolderHeart, Settings } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import emblemSvg from '@/assets/brand/ct-quest-emblem.svg';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { getMissionById, parseGradeParam } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';

function resolveActiveGrade(pathname: string): string | null {
  const gradeMatch = pathname.match(/^\/grade\/([3-6])(?:\/|$)/);
  if (gradeMatch) {
    const parsed = parseGradeParam(gradeMatch[1]);
    return parsed ? String(parsed) : null;
  }
  const missionMatch = pathname.match(/^\/mission\/([^/]+)$/);
  if (missionMatch) {
    const ctx = getMissionById(missionMatch[1]);
    return ctx ? String(ctx.grade.grade) : null;
  }
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { envelope, storageStatus } = useProgress();
  const activeGrade = resolveActiveGrade(pathname);
  const companion = COMPANIONS[envelope.preferences.companionId];

  useEffect(() => {
    const root = document.documentElement;
    if (activeGrade) {
      root.dataset.grade = activeGrade;
    } else {
      delete root.dataset.grade;
    }
  }, [activeGrade]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link" aria-label="CT Quest home">
            <img src={emblemSvg} alt="" aria-hidden="true" width={46} height={46} />
            <span>
              <span className="brand-title">CT Quest</span>
              <span className="brand-subtitle">Grades 3–6 CT &amp; AI Companion</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation">
            <ul className="nav-list">
              <li>
                <NavLink to="/" end className="nav-link">
                  <Compass size={18} aria-hidden="true" />
                  <span>Quest Trail</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/teacher" className="nav-link">
                  <BookOpen size={18} aria-hidden="true" />
                  <span>Teacher Guide</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/portfolio" className="nav-link">
                  <FolderHeart size={18} aria-hidden="true" />
                  <span>Portfolio</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/settings" className="nav-link">
                  <Settings size={18} aria-hidden="true" />
                  <span>Settings</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          <Link
            to="/settings"
            className="pill pill-world no-print"
            aria-label={`Active explorer ${envelope.alias} with companion ${companion.name}. Open settings.`}
            style={{ textDecoration: 'none', minHeight: 44 }}
          >
            <CompanionAvatar companionId={companion.id} size={28} decorative />
            <span>
              {envelope.guestMode ? 'Guest' : envelope.alias} · {companion.name}
            </span>
          </Link>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {storageStatus === 'unavailable' && (
          <div className="banner banner-warn" role="status" style={{ marginBottom: '20px' }}>
            <strong>Guest session active:</strong> Browser storage is unavailable or blocked. You
            can explore freely, and nothing is saved after closing this tab.
          </div>
        )}
        {storageStatus === 'recovered-corrupt' && (
          <div className="banner banner-warn" role="status" style={{ marginBottom: '20px' }}>
            <strong>Saved data recovered:</strong> A damaged local save record was detected and
            safely reset to default preferences.
          </div>
        )}
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>CT Quest</strong> · Static browser-only companion · Zero accounts, zero
            tracking, zero cloud AI.
          </span>
          <span>
            All preferences stay in this browser only. Unplugged classroom hours remain hands-on.
          </span>
        </div>
      </footer>
    </div>
  );
}
