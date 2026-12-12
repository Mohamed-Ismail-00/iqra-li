// P6-12: the reviewer's form for one clause, or for a clause the model missed. Saving sends only
// what the form holds; the server records every save as a correction (who and when).
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { addClause, updateClause } from "../../api/reviews";
import Button from "../ui/Button";
import "../ui/Field.css";
import "./ClauseEditor.css";

const SEVERITIES = ["high", "medium", "info", "none"];
const TEXTS = ["plain", "whyRisky", "whatToDo"];

function startValues(clause) {
  return {
    text: "",
    page: 1,
    severity: clause ? clause.severity : "medium",
    categories: clause ? clause.categories.map((category) => category.key) : [],
    plain: clause ? clause.plain : "",
    whyRisky: clause ? clause.whyRisky : "",
    whatToDo: clause ? clause.whatToDo : "",
    uncertain: clause ? clause.uncertain : false,
  };
}

// New clauses send text and page; existing ones send uncertain instead.
function toBody(values, isNew) {
  const { text, page, uncertain, ...common } = values;
  return isNew ? { ...common, text: text.trim(), page: Number(page) } : { ...common, uncertain };
}

function CategoryChoices({ idPrefix, categories, chosen, onChange }) {
  const { t, language } = useSettings();
  const toggle = (key) =>
    onChange(chosen.includes(key) ? chosen.filter((item) => item !== key) : [...chosen, key]);
  return (
    <fieldset className="clause-editor-categories">
      <legend className="field-label">{t("editor.categories")}</legend>
      {categories.map((category) => (
        <label key={category.key} className="clause-editor-check" htmlFor={`${idPrefix}-${category.key}`}>
          <input
            id={`${idPrefix}-${category.key}`}
            type="checkbox"
            checked={chosen.includes(category.key)}
            onChange={() => toggle(category.key)}
          />
          {language === "ar" ? category.nameAr : category.nameEn}
        </label>
      ))}
    </fieldset>
  );
}

function NewClauseFields({ idPrefix, values, set, pageCount }) {
  const { t } = useSettings();
  return (
    <>
      <label className="field-label" htmlFor={`${idPrefix}-text`}>
        {t("editor.text")}
      </label>
      <textarea
        id={`${idPrefix}-text`}
        className="field-input"
        rows={3}
        maxLength={5000}
        value={values.text}
        onChange={set("text")}
      />
      <label className="field-label" htmlFor={`${idPrefix}-page`}>
        {t("editor.page")}
      </label>
      <select id={`${idPrefix}-page`} className="field-input" value={values.page} onChange={set("page")}>
        {Array.from({ length: pageCount }, (_, index) => (
          <option key={index + 1} value={index + 1}>
            {index + 1}
          </option>
        ))}
      </select>
    </>
  );
}

export default function ClauseEditor({ clause, documentId, pageCount, categories, onSaved }) {
  const { t, errorText } = useSettings();
  const isNew = !clause;
  const idPrefix = isNew ? "new-clause" : `edit-${clause.key}`;
  const [values, setValues] = useState(() => startValues(clause));
  const [state, setState] = useState({ saving: false, error: null, saved: false });
  const set = (name) => (event) => setValues({ ...values, [name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setState({ saving: true, error: null, saved: false });
    try {
      const body = toBody(values, isNew);
      const saved = isNew ? await addClause(documentId, body) : await updateClause(clause._id, body);
      onSaved(saved);
      if (isNew) setValues(startValues(null));
      setState({ saving: false, error: null, saved: true });
    } catch (err) {
      setState({ saving: false, error: errorText(err.code), saved: false });
    }
  }

  return (
    <form className="clause-editor" onSubmit={handleSubmit} noValidate>
      {isNew && <NewClauseFields idPrefix={idPrefix} values={values} set={set} pageCount={pageCount} />}
      <label className="field-label" htmlFor={`${idPrefix}-severity`}>
        {t("editor.severity")}
      </label>
      <select
        id={`${idPrefix}-severity`}
        className="field-input"
        value={values.severity}
        onChange={set("severity")}
      >
        {SEVERITIES.map((severity) => (
          <option key={severity} value={severity}>
            {t(severity === "none" ? "editor.severityNone" : `severity.${severity}`)}
          </option>
        ))}
      </select>
      <CategoryChoices
        idPrefix={idPrefix}
        categories={categories}
        chosen={values.categories}
        onChange={(chosen) => setValues({ ...values, categories: chosen })}
      />
      {TEXTS.map((name) => (
        <div key={name} className="field">
          <label className="field-label" htmlFor={`${idPrefix}-${name}`}>
            {t(`clause.${name}`)}
          </label>
          <textarea
            id={`${idPrefix}-${name}`}
            className="field-input"
            rows={2}
            maxLength={2000}
            value={values[name]}
            onChange={set(name)}
            dir="auto"
          />
        </div>
      ))}
      {!isNew && (
        <label className="clause-editor-check" htmlFor={`${idPrefix}-uncertain`}>
          <input
            id={`${idPrefix}-uncertain`}
            type="checkbox"
            checked={values.uncertain}
            onChange={(event) => setValues({ ...values, uncertain: event.target.checked })}
          />
          {t("editor.uncertain")}
        </label>
      )}
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <p role="status">{state.saved ? t(isNew ? "editor.added" : "editor.saved") : ""}</p>
      <Button type="submit" loading={state.saving}>
        {t(isNew ? "editor.add" : "editor.save")}
      </Button>
    </form>
  );
}
