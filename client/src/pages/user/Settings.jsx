// P6-10 Settings: display (language, theme, font size, contrast), how long papers are kept, and
// deleting the account after the password is entered again.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { deleteMe } from "../../api/auth";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import "../../components/ui/Field.css";
import "./Settings.css";

// One group of radio buttons: the visible choice is always the saved one.
function Choice({ name, legend, value, options, onChange }) {
  return (
    <fieldset className="settings-choice">
      <legend className="field-label">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="settings-option">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function DisplaySettings() {
  const { t, language, setLanguage, theme, fontSize, contrast, update } = useSettings();
  const options = (prefix, values) => values.map((value) => ({ value, label: t(`${prefix}${value}`) }));
  return (
    <section className="settings-section" aria-labelledby="display-title">
      <h2 id="display-title">{t("settingsPage.display")}</h2>
      <Choice
        name="language"
        legend={t("settings.language")}
        value={language}
        onChange={setLanguage}
        options={[
          { value: "ar", label: "العربية" },
          { value: "en", label: "English" },
        ]}
      />
      <Choice
        name="theme"
        legend={t("settings.theme")}
        value={theme}
        onChange={(value) => update({ theme: value })}
        options={options("settingsPage.theme_", ["system", "light", "dark"])}
      />
      <Choice
        name="fontSize"
        legend={t("settingsPage.fontSize")}
        value={fontSize}
        onChange={(value) => update({ fontSize: value })}
        options={options("settingsPage.font_", ["normal", "large", "larger"])}
      />
      <Choice
        name="contrast"
        legend={t("settingsPage.contrast")}
        value={contrast}
        onChange={(value) => update({ contrast: value })}
        options={options("settingsPage.contrast_", ["normal", "high"])}
      />
    </section>
  );
}

function DeleteAccount() {
  const { logout } = useAuth();
  const { t, errorText } = useSettings();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [state, setState] = useState({ deleting: false, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!password) return setState({ deleting: false, error: t("validation.passwordRequired") });
    if (!window.confirm(t("settingsPage.deleteConfirm"))) return;
    setState({ deleting: true, error: null });
    try {
      await deleteMe(password);
      navigate("/");
      await logout().catch(() => {}); // the session is already gone; this clears the page's user
    } catch (err) {
      setState({ deleting: false, error: errorText(err.code) });
    }
  }

  return (
    <section className="settings-section settings-danger" aria-labelledby="delete-title">
      <h2 id="delete-title">{t("settingsPage.deleteTitle")}</h2>
      <p>{t("settingsPage.deleteHint")}</p>
      <form className="settings-form" onSubmit={handleSubmit} noValidate>
        <Field
          id="delete-password"
          type="password"
          label={t("auth.password")}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={state.error}
        />
        <Button type="submit" variant="secondary" loading={state.deleting}>
          {t("settingsPage.delete")}
        </Button>
      </form>
    </section>
  );
}

export default function Settings() {
  const { t } = useSettings();
  return (
    <section className="page settings">
      <h1>{t("settingsPage.title")}</h1>
      <DisplaySettings />
      <DeleteAccount />
    </section>
  );
}
