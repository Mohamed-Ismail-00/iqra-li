// Phase 5 home: what the service does and where to start. P6-17 adds the marked sample page.
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import homePath from "../../utils/homePath";
import "../../components/ui/Button.css";
import "./Home.css";

export default function Home() {
  const { user } = useAuth();
  const { t } = useSettings();

  return (
    <section className="home">
      <h1 className="home-title">{t("home.title")}</h1>
      <p className="home-intro">{t("home.intro")}</p>
      <div className="home-actions">
        {user ? (
          <Link className="button button-primary" to={homePath(user.role)}>
            {t("home.openPapers")}
          </Link>
        ) : (
          <>
            <Link className="button button-primary" to="/register">
              {t("nav.register")}
            </Link>
            <Link to="/login">{t("nav.login")}</Link>
          </>
        )}
      </div>
    </section>
  );
}
