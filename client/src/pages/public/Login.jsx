// Login with live checks (P5-08). A field shows its message once it was left or the form was sent.
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import homePath from "../../utils/homePath";
import { checkLogin, hasErrors } from "../../utils/validators";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import FormAlert from "./FormAlert";
import "./AuthPage.css";

export default function Login() {
  const { user, login, sessionEnded } = useAuth();
  const { t, errorText } = useSettings();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState(null);

  const errors = checkLogin(values);
  const show = (field) => ((touched[field] || submitted) && errors[field] ? t(errors[field]) : null);
  // Once login sets the user, this page re-renders and sends the person to their role's home.
  const goTo = (location.state && location.state.from) || homePath(user && user.role);

  if (user) return <Navigate to={goTo} replace />;

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (hasErrors(errors)) return;

    setSending(true);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setServerError(err.code);
      setSending(false);
    }
  }

  let alert = null;
  if (serverError) alert = errorText(serverError);
  else if (submitted && hasErrors(errors)) alert = t("auth.fixFields");
  else if (sessionEnded) alert = errorText("UNAUTHENTICATED");

  return (
    <section className="auth-page">
      <h1>{t("auth.loginTitle")}</h1>
      <FormAlert message={alert} />
      <form className="auth-page-form" onSubmit={handleSubmit} noValidate>
        <Field
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          label={t("auth.email")}
          value={values.email}
          onChange={handleChange}
          onBlur={() => setTouched({ ...touched, email: true })}
          error={show("email")}
          dir="ltr"
        />
        <Field
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          label={t("auth.password")}
          value={values.password}
          onChange={handleChange}
          onBlur={() => setTouched({ ...touched, password: true })}
          error={show("password")}
        />
        <Button type="submit" loading={sending}>
          {t("nav.login")}
        </Button>
      </form>
      <p className="auth-page-switch">
        {t("auth.noAccount")} <Link to="/register">{t("nav.register")}</Link>
      </p>
    </section>
  );
}
