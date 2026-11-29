import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardOverview } from './pages/DashboardOverview';
import { ScriptWriter } from './pages/ScriptWriter';
import { ScriptEditor } from './pages/ScriptEditor';
import { MyScripts } from './pages/MyScripts';
import { ContentIdeas } from './pages/ContentIdeas';
import { HookGenerator } from './pages/HookGenerator';
import { TitleGenerator } from './pages/TitleGenerator';
import { SeoStudio } from './pages/SeoStudio';
import { ThumbnailStudio } from './pages/ThumbnailStudio';
import { ScenePlanner } from './pages/ScenePlanner';
import { ContentCalendar } from './pages/ContentCalendar';
import { Settings } from './pages/Settings';
import { useAuth } from './context/AuthContext';

// Protected route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Dashboard Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="writer" element={<ScriptWriter />} />
        <Route path="editor/:id" element={<ScriptEditor />} />
        <Route path="scripts" element={<MyScripts />} />
        <Route path="ideas" element={<ContentIdeas />} />
        <Route path="hooks" element={<HookGenerator />} />
        <Route path="titles" element={<TitleGenerator />} />
        <Route path="seo" element={<SeoStudio />} />
        <Route path="thumbnails" element={<ThumbnailStudio />} />
        <Route path="scenes" element={<ScenePlanner />} />
        <Route path="calendar" element={<ContentCalendar />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
