import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PlannerProvider } from './context/PlannerContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { DashboardPage } from './pages/DashboardPage';
import { DailyPlannerPage } from './pages/DailyPlannerPage';
import { WeekPage } from './pages/WeekPage';
import { IdeasPage } from './pages/IdeasPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <PlannerProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="daily" element={<DailyPlannerPage />} />
              <Route path="week" element={<WeekPage />} />
              <Route path="ideas" element={<IdeasPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </PlannerProvider>
    </BrowserRouter>
  );
}
