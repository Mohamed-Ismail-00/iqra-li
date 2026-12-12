// P6-17 / R-04 home: the marked sample page is the hero (design.md 1.1 and 3), then how it works
// in three drawn steps on one sheet, then the privacy promise with a link to the full privacy page.
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import homePath from "../../utils/homePath";
import useInView from "../../hooks/useInView";
import SamplePage from "./SamplePage";
import "../../components/ui/Button.css";
import "./Home.css";

const STEPS = [1, 2, 3];

// One line drawing per step: a phone over a paper, a marked paper, a paper with a margin note.
const STEP_ART = {
  1: (
    <>
      <path d="M14 10h26l8 8v30H14z" />
      <path d="M22 22h16M22 29h20M22 36h12" />
      <rect x="34" y="26" width="18" height="30" rx="3" className="step-art-fill" />
      <circle cx="43" cy="38" r="4.5" />
    </>
  ),
  2: (
    <>
      <path d="M12 8h32l8 8v40H12z" />
      <rect x="17" y="20" width="30" height="7" className="step-art-high" />
      <path d="M19 34h26M19 41h26" />
      <rect x="17" y="46" width="22" height="6" className="step-art-medium" />
    </>
  ),
  3: (
    <>
      <path d="M8 8h28l6 6v42H8z" />
      <path d="M14 20h20M14 27h22M14 34h16" />
      <path d="M48 16v36" className="step-art-pen" />
      <path d="M52 22h6M52 29h5M52 36h6" />
    </>
  ),
};

function Steps() {
  const { t } = useSettings();
  const [ref, visible] = useInView();
  return (
    <ol ref={ref} className="home-steps">
      {STEPS.map((step) => (
        <li
          key={step}
          className={visible ? "reveal is-visible" : "reveal"}
          style={{ "--reveal-delay": `${(step - 1) * 120}ms` }}
        >
          <svg className="step-art" viewBox="0 0 64 64" aria-hidden="true">
            {STEP_ART[step]}
          </svg>
          <h3>{t(`home.step${step}Title`)}</h3>
          <p>{t(`home.step${step}Text`)}</p>
        </li>
      ))}
    </ol>
  );
}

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

      <section className="home-section home-sheet" aria-labelledby="steps-title">
        <h2 id="steps-title">{t("home.stepsTitle")}</h2>
        <Steps />
      </section>

      <section className="home-section home-privacy" aria-labelledby="privacy-title">
        <div className="home-privacy-text">
          <h2 id="privacy-title">{t("home.privacyTitle")}</h2>
          <p>{t("home.privacyText")}</p>
          <p>{t("privacyPage.admin")}</p>
          <Link to="/privacy">{t("home.privacyLink")}</Link>
        </div>
        <svg className="home-privacy-art" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M18 22h46l14 14v48H18z" />
          <path d="M28 40h30M28 48h40M28 56h22" />
          <rect x="28" y="62" width="34" height="7" className="step-art-fill" />
          <path d="M40 30v-6a8 8 0 0 1 16 0v6" />
          <rect x="34" y="30" width="28" height="20" rx="3" className="home-privacy-lock" />
        </svg>
      </section>
    </div>
  );
}
