// All client paths (P5-07). Phase 6 adds the user pages, then the reviewer and admin pages.
import { Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useSettings } from "./context/SettingsContext";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Skeleton from "./components/ui/Skeleton";
import ErrorState from "./components/ui/ErrorState";
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import NotFound from "./pages/public/NotFound";
import MyDocuments from "./pages/user/MyDocuments";
import Upload from "./pages/user/Upload";
import DocumentView from "./pages/user/DocumentView";
import Deadlines from "./pages/user/Deadlines";
import SharedWithMe from "./pages/user/SharedWithMe";
import Reviews from "./pages/user/Reviews";
import ReviewView from "./pages/user/ReviewView";
import Settings from "./pages/user/Settings";
import Queue from "./pages/reviewer/Queue";
import ReviewEditor from "./pages/reviewer/ReviewEditor";

export default function AppRoutes() {
  const { status, loadError, reload } = useAuth();
  const { t } = useSettings();

  // Until GET /auth/me answers we do not know if this is a guest; a failure gets "Try again" (P5-10).
  if (status === "loading") return <Skeleton rows={4} label={t("app.loading")} />;
  if (status === "error") return <ErrorState code={loadError} onRetry={reload} />;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/documents"
        element={
          <ProtectedRoute roles={["user"]}>
            <MyDocuments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload"
        element={
          <ProtectedRoute roles={["user"]}>
            <Upload />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents/:id"
        element={
          <ProtectedRoute roles={["user", "reviewer"]}>
            <DocumentView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deadlines"
        element={
          <ProtectedRoute roles={["user"]}>
            <Deadlines />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shared"
        element={
          <ProtectedRoute roles={["user"]}>
            <SharedWithMe />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews"
        element={
          <ProtectedRoute roles={["user"]}>
            <Reviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews/:id"
        element={
          <ProtectedRoute roles={["user"]}>
            <ReviewView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute roles={["user", "reviewer", "admin"]}>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviewer"
        element={
          <ProtectedRoute roles={["reviewer"]}>
            <Queue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviewer/requests/:id"
        element={
          <ProtectedRoute roles={["reviewer"]}>
            <ReviewEditor />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
