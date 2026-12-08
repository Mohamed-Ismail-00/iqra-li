// Language, theme, font size and contrast (P5-06). Saved in localStorage; public/boot.js reads the
// same key before the first paint. The language is also saved on the account.
import { createContext, useContext, useEffect, useState } from "react";
import { translate, errorMessage, formatDate, formatNumber } from "../i18n";
import { updateMe } from "../api/auth";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "settings";
const DEFAULTS = { language: "ar", theme: "system", fontSize: "normal", contrast: "normal" };

const SettingsContext = createContext(null);

function readSaved() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch (err) {
    return DEFAULTS;
  }
}

function systemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Writes the settings on <html>, where the CSS reads them.
function applyToPage(settings) {
  const html = document.documentElement;
  html.lang = settings.language;
  html.dir = settings.language === "ar" ? "rtl" : "ltr";
  html.dataset.theme = settings.theme === "system" ? systemTheme() : settings.theme;
  html.dataset.fontSize = settings.fontSize;
  html.dataset.contrast = settings.contrast;
  document.title = translate(settings.language, "app.name");
}

export function SettingsProvider({ children }) {
  const { user, setUser } = useAuth();
  const [settings, setSettings] = useState(readSaved);

  useEffect(() => {
    applyToPage(settings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  // "Same as device": follow the system when it switches between light and dark.
  useEffect(() => {
    if (settings.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyToPage(settings);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [settings]);

  // After login (or a restored session) the account's language wins, so it follows the person.
  const userId = user ? user._id : null;
  useEffect(() => {
    if (user && user.language !== settings.language) {
      setSettings((current) => ({ ...current, language: user.language }));
    }
  }, [userId]);

  function update(changes) {
    setSettings((current) => ({ ...current, ...changes }));
  }

  async function setLanguage(language) {
    update({ language });
    if (!user || user.language === language) return;
    try {
      setUser(await updateMe({ language }));
    } catch (err) {
      // The page already switched; the account keeps its old language until the next change.
    }
  }

  const language = settings.language;
  const value = {
    ...settings,
    update,
    setLanguage,
    t: (key, params) => translate(language, key, params),
    errorText: (code) => errorMessage(language, code),
    formatDate: (date) => formatDate(language, date),
    formatNumber: (number) => formatNumber(language, number),
  };
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
