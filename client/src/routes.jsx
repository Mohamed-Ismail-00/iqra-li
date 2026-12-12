// All client paths (P5-07). Phase 6 adds the upload, document, deadline, reviewer and admin pages.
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
          <ProtectedRoute roles={["user", "reviewer", "admin"]}>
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
