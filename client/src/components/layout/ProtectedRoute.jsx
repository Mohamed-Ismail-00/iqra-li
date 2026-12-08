// Hides pages from guests and from the wrong role (P5-07). This is for the experience only: the real
// protection is requireAuth and requireRole on the server.
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";

export default function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth();
  const { t } = useSettings();
  const location = useLocation();

  if (status === "loading") return null; // the session is not known yet

  if (!user) {
    // After login, the person comes back to the page they asked for.
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <section className="page">
        <h1>{t("forbidden.title")}</h1>
        <p>{t("errors.FORBIDDEN")}</p>
      </section>
    );
  }

  return children;
}
