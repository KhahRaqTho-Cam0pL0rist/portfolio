import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DemoPortfolioProvider } from './DemoContext';
import { PortfolioPage } from '@/pages/public/PortfolioPage';
import { ProjectDetailPage } from '@/pages/public/ProjectDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RequireAuth } from '@/features/auth/components/RequireAuth';
import { AdminLayout } from '@/layouts/admin-layout/AdminLayout';

const LoginPage = lazy(() =>
  import('@/pages/admin/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ProfilePage = lazy(() =>
  import('@/pages/admin/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SkillsPage = lazy(() =>
  import('@/pages/admin/SkillsPage').then((m) => ({ default: m.SkillsPage }))
);
const ProjectsPage = lazy(() =>
  import('@/pages/admin/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ProjectEditorPage = lazy(() =>
  import('@/pages/admin/ProjectEditorPage').then((m) => ({ default: m.ProjectEditorPage }))
);
const MediaLibraryPage = lazy(() =>
  import('@/pages/admin/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage }))
);
const SectionsPage = lazy(() =>
  import('@/pages/admin/SectionsPage').then((m) => ({ default: m.SectionsPage }))
);
const AppearancePage = lazy(() =>
  import('@/pages/admin/AppearancePage').then((m) => ({ default: m.AppearancePage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ExperiencePage = lazy(() =>
  import('@/pages/admin/ContentManagersPages').then((m) => ({ default: m.ExperiencePage }))
);
const EducationPage = lazy(() =>
  import('@/pages/admin/ContentManagersPages').then((m) => ({ default: m.EducationPage }))
);
const WorkflowPage = lazy(() =>
  import('@/pages/admin/ContentManagersPages').then((m) => ({ default: m.WorkflowPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] text-[14px] text-[#52605C]">
      Đang tải khu vực quản trị...
    </div>
  );
}

export function AppRouter() {
  return (
    <QueryClientProvider client={queryClient}>
      <DemoPortfolioProvider>
        <BrowserRouter>
          <Suspense fallback={<AdminFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PortfolioPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />

              {/* Owner Auth Route */}
              <Route path="/admin/login" element={<LoginPage />} />

              {/* Protected Owner Dashboard Routes (SRS §5.3) */}
              <Route
                path="/admin"
                element={
                  <RequireAuth>
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="skills" element={<SkillsPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="projects/new" element={<ProjectEditorPage />} />
                <Route path="projects/:id/edit" element={<ProjectEditorPage />} />
                <Route path="experience" element={<ExperiencePage />} />
                <Route path="education" element={<EducationPage />} />
                <Route path="workflow" element={<WorkflowPage />} />
                <Route path="media" element={<MediaLibraryPage />} />
                <Route path="sections" element={<SectionsPage />} />
                <Route path="appearance" element={<AppearancePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </DemoPortfolioProvider>
    </QueryClientProvider>
  );
}
