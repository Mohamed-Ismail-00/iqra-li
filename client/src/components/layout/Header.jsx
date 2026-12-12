// Site header: name, main links, language and theme. Logged-in links come from the user's state.
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import Button from "../ui/Button";
import "./Header.css";

function DisplaySettings() {
  const { t, language, setLanguage, theme, update } = useSettings();
  const otherLanguage = language === "ar" ? "en" : "ar";

  return (
    <div className="header-settings" role="group" aria-label={t("settings.label")}>
      <Button variant="text" lang={otherLanguage} onClick={() => setLanguage(otherLanguage)}>
        {t("settings.switchLanguage")}
      </Button>
      <label className="header-theme">
        <span className="visually-hidden">{t("settings.theme")}</span>
        <select value={theme} onChange={(event) => update({ theme: event.target.value })}>
          <option value="system">{t("settings.themeSystem")}</option>
          <option value="light">{t("settings.themeLight")}</option>
          <option value="dark">{t("settings.themeDark")}</option>
        </select>
      </label>
    </div>
  );
}

export default function Header() {
  const { user, logout } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  // Below 1024 px the links sit behind «القائمة»; moving to another page closes it.
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Leave the protected page first; otherwise its guard would send the person to the login page.
  async function handleLogout() {
    navigate("/");
    await logout().catch(() => {}); // the user is cleared either way
  }

  return (
    <header className="header">
      <Link className="header-name" to="/">
        <svg className="header-seal" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" />
          <circle cx="16" cy="16" r="11" className="header-seal-thin" />
          <path d="M11 20.5 19.5 12l1.6 1.6-8.5 8.5-2.6.9z" />
        </svg>
        {t("app.name")}
      </Link>
      <button
        type="button"
        className="header-menu-button"
        aria-expanded={menuOpen}
        aria-controls="main-nav"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {t("nav.menu")}
      </button>
      <nav
        id="main-nav"
        className={menuOpen ? "header-nav header-nav-open" : "header-nav"}
        aria-label={t("nav.label")}
      >
        {user ? (
          <>
            {user.role === "user" && (
              <>
                <NavLink to="/documents" end>
                  {t("nav.myPapers")}
                </NavLink>
                <NavLink to="/upload">{t("nav.upload")}</NavLink>
                <NavLink to="/deadlines">{t("nav.deadlines")}</NavLink>
                <NavLink to="/shared">{t("nav.shared")}</NavLink>
                <NavLink to="/reviews" end>
                  {t("nav.reviews")}
                </NavLink>
              </>
            )}
            {user.role === "reviewer" && <NavLink to="/reviewer">{t("nav.queue")}</NavLink>}
            {user.role === "admin" && (
              <>
                <NavLink to="/admin" end>
                  {t("nav.admin")}
                </NavLink>
                <NavLink to="/admin/users">{t("nav.users")}</NavLink>
                <NavLink to="/admin/types">{t("nav.types")}</NavLink>
                <NavLink to="/admin/risks">{t("nav.risks")}</NavLink>
              </>
            )}
            <NavLink to="/settings">{t("nav.settings")}</NavLink>
            <Button variant="text" onClick={handleLogout}>
              {t("nav.logout")}
            </Button>
          </>
        ) : (
          <>
            <NavLink to="/login">{t("nav.login")}</NavLink>
            <NavLink to="/register">{t("nav.register")}</NavLink>
          </>
        )}
      </nav>
      <DisplaySettings />
    </header>
  );
}
