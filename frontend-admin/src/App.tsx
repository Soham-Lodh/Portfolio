import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { LoadingSpinner } from './components/UI.js';
import ProtectedRoute from './components/ProtectedRoute.js';

const LoginPage = lazy(() => import('./pages/LoginPage.js'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.js'));
const MessagesPage = lazy(() => import('./pages/MessagesPage.js'));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-bg-deep">
    <LoadingSpinner />
  </div>
);

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

function AppRoutes() {
  const { pathname: location } = useLocation();

  useEffect(() => {
    const pageName =
      location === '/projects'
        ? 'Projects'
        : location === '/messages'
          ? 'Messages'
          : location === '/login'
            ? 'Login'
            : 'Dashboard';
    document.title = `${pageName} | Soham Lodh Portfolio Admin`;
  }, [location]);

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <ProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
