// Create an account (P5-08). The account starts in the language the page is shown in.
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import homePath from "../../utils/homePath";
import { checkRegister, hasErrors } from "../../utils/validators";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import FormAlert from "./FormAlert";
import "./AuthPage.css";

export default function Register() {
  const { user, register } = useAuth();
  const { t, errorText, language } = useSettings();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState(null);

  const errors = checkRegister(values);
  const show = (field) => ((touched[field] || submitted) && errors[field] ? t(errors[field]) : null);

  if (user) return <Navigate to={homePath(user.role)} replace />;

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function fieldProps(field) {
    return {
      id: `register-${field}`,
      name: field,
      label: t(`auth.${field}`),
      value: values[field],
      onChange: handleChange,
      onBlur: () => setTouched({ ...touched, [field]: true }),
      error: show(field),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (hasErrors(errors)) return;

    setSending(true);
    try {
      await register({ ...values, language });
      navigate("/documents", { replace: true });
    } catch (err) {
      setServerError(err.code);
      setSending(false);
    }
  }

  let alert = null;
  if (serverError) alert = errorText(serverError);
  else if (submitted && hasErrors(errors)) alert = t("auth.fixFields");

  return (
    <section className="auth-page">
      <h1>{t("auth.registerTitle")}</h1>
      <FormAlert message={alert} />
      <form className="auth-page-form" onSubmit={handleSubmit} noValidate>
        <Field {...fieldProps("name")} autoComplete="name" />
        <Field {...fieldProps("email")} type="email" autoComplete="email" dir="ltr" />
        <Field
          {...fieldProps("password")}
          type="password"
          autoComplete="new-password"
          hint={t("auth.passwordHint")}
        />
        <Button type="submit" loading={sending}>
          {t("nav.register")}
        </Button>
      </form>
      <p className="auth-page-switch">
        {t("auth.haveAccount")} <Link to="/login">{t("nav.login")}</Link>
      </p>
    </section>
  );
}
