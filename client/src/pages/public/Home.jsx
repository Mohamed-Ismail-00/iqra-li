// P6-17 home: the marked sample page is the hero (design.md 1.1 and 3), then how it works in
// three steps, then the privacy promise with a link to the full privacy page.
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import homePath from "../../utils/homePath";
import SamplePage from "./SamplePage";
import "../../components/ui/Button.css";
import "./Home.css";

const STEPS = [1, 2, 3];

function HomeActions() {
  const { user } = useAuth();
  const { t } = useSettings();
  if (user) {
    return (
      <div className="home-actions">
        <Link className="button button-primary" to={homePath(user.role)}>
          {t("home.openPapers")}
        </Link>
      </div>
    );
  }
  return (
    <div className="home-actions">
      <Link className="button button-primary" to="/register">
        {t("nav.register")}
      </Link>
      <Link to="/login">{t("nav.login")}</Link>
    </div>
  );
}

export default function Home() {
  const { t } = useSettings();
  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-lead">
          <h1 id="home-title" className="home-title">
            {t("home.title")}
          </h1>
          <p className="home-intro">{t("home.intro")}</p>
          <HomeActions />
        </div>
        <SamplePage />
      </section>

      <section className="home-section" aria-labelledby="steps-title">
        <h2 id="steps-title">{t("home.stepsTitle")}</h2>
        <ol className="home-steps">
          {STEPS.map((step) => (
            <li key={step}>
              <h3>{t(`home.step${step}Title`)}</h3>
              <p>{t(`home.step${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section home-privacy" aria-labelledby="privacy-title">
        <h2 id="privacy-title">{t("home.privacyTitle")}</h2>
        <p>{t("home.privacyText")}</p>
        <p>{t("privacyPage.admin")}</p>
        <Link to="/privacy">{t("home.privacyLink")}</Link>
      </section>
    </div>
  );
}
