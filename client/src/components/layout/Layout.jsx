// Page frame: skip link, header, main (one h1 per page inside), footer (design.md 9).
import { useSettings } from "../../context/SettingsContext";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout({ children }) {
  const { t } = useSettings();
  return (
    <div className="layout">
      <a className="layout-skip" href="#main">
        {t("app.skipToContent")}
      </a>
      <Header />
      <main className="layout-main" id="main" tabIndex="-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
