import { HashRouter, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from '@/features/progress/ProgressContext';
import { AppShell } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { GradeHubPage } from './pages/GradeHubPage';
import { HomePage } from './pages/HomePage';
import { MissionPage } from './pages/MissionPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { SettingsPage } from './pages/SettingsPage';
import { TeacherPage } from './pages/TeacherPage';
import { UnitHubPage } from './pages/UnitHubPage';

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/grade/:grade" element={<GradeHubPage />} />
        <Route path="/grade/:grade/unit/:unitId" element={<UnitHubPage />} />
        <Route path="/mission/:missionId" element={<MissionPage />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </ProgressProvider>
    </ErrorBoundary>
  );
}
