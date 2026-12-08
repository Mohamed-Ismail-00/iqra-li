// Runs before the first paint (P5-01). Reads the saved settings; SettingsContext keeps them in sync later.
(function () {
  var html = document.documentElement;
  var saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("settings")) || {};
  } catch (err) {
    saved = {};
  }
  var language = saved.language === "en" ? "en" : "ar";
  var theme = saved.theme === "light" || saved.theme === "dark" ? saved.theme : null;
  if (!theme) theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  html.lang = language;
  html.dir = language === "ar" ? "rtl" : "ltr";
  html.dataset.theme = theme;
  html.dataset.contrast = saved.contrast === "high" ? "high" : "normal";
  html.dataset.fontSize = ["large", "larger"].indexOf(saved.fontSize) >= 0 ? saved.fontSize : "normal";
  document.title = language === "ar" ? "اقرأ لي" : "Iqra Li";
})();
