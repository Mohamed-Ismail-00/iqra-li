import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";

export default function NotFound() {
  const { t } = useSettings();
  return (
    <section className="page">
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.body")}</p>
      <p>
        <Link to="/">{t("notFound.home")}</Link>
      </p>
    </section>
  );
}
