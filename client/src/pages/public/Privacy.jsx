// P6-17: what we keep, what leaves the server, who can see a paper, when it is deleted, and the
// limits of the service. Public, so it can be read before making an account.
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import "./Privacy.css";

const SECTIONS = ["keep", "send", "view", "delete", "limits"];

export default function Privacy() {
  const { t } = useSettings();
  const { user } = useAuth();
  return (
    <article className="page privacy">
      <h1>{t("privacyPage.title")}</h1>
      <p className="privacy-intro">{t("privacyPage.intro")}</p>
      {SECTIONS.map((name) => (
        <section key={name} aria-labelledby={`privacy-${name}`}>
          <h2 id={`privacy-${name}`}>{t(`privacyPage.${name}Title`)}</h2>
          <p>{t(`privacyPage.${name}Text`)}</p>
          {name === "view" && <p>{t("privacyPage.admin")}</p>}
          {name === "delete" && user && <Link to="/settings">{t("privacyPage.openSettings")}</Link>}
          {name === "limits" && <p>{t("legal.limit")}</p>}
        </section>
      ))}
    </article>
  );
}
