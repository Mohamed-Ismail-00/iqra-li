// Page frame: skip link, header, main (one h1 per page inside), footer (design.md 9). The wrapper is
// keyed by the path, so each new page plays the short "settles on the desk" entrance (motion.css).
import { useLocation } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout({ children }) {
  const { t } = useSettings();
  const { pathname } = useLocation();
  return (
    <div className="layout">
      <a className="layout-skip" href="#main">
        {t("app.skipToContent")}
      </a>
      <Header />
      <main className="layout-main" id="main" tabIndex="-1">
        <div className="page-enter" key={pathname}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
