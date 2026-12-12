// P6-16: the add/edit form for a paper type or a risk type. `fields` says which inputs the page has;
// the key is asked only when adding, because the server never changes it (openapi.yaml).
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import Button from "../../components/ui/Button";
import "../../components/ui/Field.css";

const KEY_RULE = /^[a-z_]{2,30}$/;

function startValues(fields, item) {
  const values = item ? {} : { key: "" };
  for (const field of fields) values[field.name] = item ? item[field.name] || "" : field.initial || "";
  return values;
}

// The same rules as the Mongoose schema, so most mistakes are caught before the request.
function checkValues(values, isNew) {
  const errors = {};
  if (isNew && !KEY_RULE.test(values.key)) errors.key = "reference.keyRule";
  for (const name of ["nameAr", "nameEn"]) {
    const length = values[name].trim().length;
    if (length < 2 || length > 60) errors[name] = "reference.nameRule";
  }
  return errors;
}

function FormField({ idPrefix, field, value, error, onChange }) {
  const { t } = useSettings();
  const id = `${idPrefix}-${field.name}`;
  const common = {
    id,
    className: "field-input",
    value,
    onChange,
    "aria-invalid": error ? "true" : undefined,
  };
  let input;
  if (field.kind === "textarea") input = <textarea {...common} rows={3} maxLength={field.max} dir="auto" />;
  else if (field.kind === "select") {
    input = (
      <select {...common}>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {t(`severity.${option}`)}
          </option>
        ))}
      </select>
    );
  } else input = <input {...common} type="text" maxLength={field.max} dir={field.dir || "auto"} />;

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {t(`reference.${field.name}`)}
      </label>
      {field.hint && <p className="field-hint">{t(field.hint)}</p>}
      {input}
      {error && <p className="field-error">{t(error)}</p>}
    </div>
  );
}

export default function ReferenceForm({ idPrefix, fields, item, submitLabel, doneLabel, onSubmit }) {
  const { errorText } = useSettings();
  const isNew = !item;
  const allFields = isNew
    ? [{ name: "key", max: 30, dir: "ltr", hint: "reference.keyHint" }, ...fields]
    : fields;
  const [values, setValues] = useState(() => startValues(fields, item));
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ saving: false, message: "", error: "" });
  const set = (name) => (event) => setValues({ ...values, [name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    const found = checkValues(values, isNew);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setState({ saving: true, message: "", error: "" });
    try {
      await onSubmit(values);
      if (isNew) setValues(startValues(fields, null));
      setState({ saving: false, message: doneLabel, error: "" });
    } catch (err) {
      setState({ saving: false, message: "", error: errorText(err.code) });
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      {allFields.map((field) => (
        <FormField
          key={field.name}
          idPrefix={idPrefix}
          field={field}
          value={values[field.name]}
          error={errors[field.name]}
          onChange={set(field.name)}
        />
      ))}
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <p role="status">{state.message}</p>
      <Button type="submit" loading={state.saving}>
        {submitLabel}
      </Button>
    </form>
  );
}
