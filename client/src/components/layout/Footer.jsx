import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import "./Footer.css";

export default function Footer() {
  const { t } = useSettings();
  return (
    <footer className="footer">
      <p>{t("legal.limit")}</p>
      <Link to="/privacy">{t("footer.privacy")}</Link>
    </footer>
  );
}
