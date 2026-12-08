import { useSettings } from "../../context/SettingsContext";
import "./Footer.css";

export default function Footer() {
  const { t } = useSettings();
  return (
    <footer className="footer">
      <p>{t("legal.limit")}</p>
    </footer>
  );
}
