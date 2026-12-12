// P6-16: one page shape for the two reference lists the admin manages: paper types
// (/document-types) and risk types (/risk-categories). Each item can be edited, turned off or on,
// or deleted; the server refuses to delete one that is in use (IN_USE), so turning it off is the way.
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { createReference, deleteReference, listReference, updateReference } from "../../api/admin";
import useFetch from "../../hooks/useFetch";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import ReferenceForm from "./ReferenceForm";
import "./Admin.css";

function ReferenceRow({ path, item, fields, onChanged }) {
  const { t, language, errorText } = useSettings();
  const [state, setState] = useState({ saving: false, error: "" });
  const name = language === "ar" ? item.nameAr : item.nameEn;

  async function run(action, message) {
    setState({ saving: true, error: "" });
    try {
      await action();
      setState({ saving: false, error: "" });
      onChanged(message);
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }
  function handleDelete() {
    if (!window.confirm(t("reference.deleteConfirm", { name }))) return;
    run(() => deleteReference(path, item._id), t("reference.deleted", { name }));
  }

  return (
    <li className={item.isActive ? "admin-item" : "admin-item admin-row-off"}>
      <h2 className="admin-item-title">
        <bdi>{name}</bdi>
      </h2>
      <p className="admin-item-meta">
        <bdi dir="ltr">{item.key}</bdi>
        <span>{t(item.isActive ? "reference.active" : "reference.inactive")}</span>
      </p>
      <div className="admin-item-actions">
        <Button
          variant="secondary"
          loading={state.saving}
          onClick={() => run(() => updateReference(path, item._id, { isActive: !item.isActive }), "")}
        >
          {t(item.isActive ? "reference.disable" : "reference.enable")}
        </Button>
        <Button variant="text" disabled={state.saving} onClick={handleDelete}>
          {t("reference.delete")}
        </Button>
      </div>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <details className="admin-details">
        <summary>{t("reference.edit")}</summary>
        <ReferenceForm
          idPrefix={`edit-${item.key}`}
          fields={fields}
          item={item}
          submitLabel={t("reference.save")}
          doneLabel={t("reference.saved")}
          onSubmit={async (values) => {
            await updateReference(path, item._id, values);
            onChanged("");
          }}
        />
      </details>
    </li>
  );
}

export default function ReferencePage({ path, title, hint, addTitle, fields }) {
  const { t } = useSettings();
  const { status, data, error, retry } = useFetch(() => listReference(path), [path]);
  const [message, setMessage] = useState("");

  function changed(text) {
    setMessage(text);
    retry();
  }

  let content;
  if (status === "loading" && !data) content = <Skeleton rows={4} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0) content = <EmptyState message={t("reference.empty")} />;
  else {
    content = (
      <ul className="admin-list">
        {data.items.map((item) => (
          <ReferenceRow key={item._id} path={path} item={item} fields={fields} onChanged={changed} />
        ))}
      </ul>
    );
  }

  return (
    <section className="page admin-page">
      <h1>{title}</h1>
      <p className="admin-hint">{hint}</p>
      <p role="status" className="admin-message">
        {message}
      </p>
      {content}
      <section className="admin-add" aria-labelledby="add-title">
        <h2 id="add-title">{addTitle}</h2>
        <ReferenceForm
          idPrefix="new"
          fields={fields}
          submitLabel={t("reference.add")}
          doneLabel={t("reference.added")}
          onSubmit={async (values) => {
            await createReference(path, values);
            retry();
          }}
        />
      </section>
    </section>
  );
}
