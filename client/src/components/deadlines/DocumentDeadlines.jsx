// P6-06 inside one paper: its deadlines (saved by the analysis) and a form to add another.
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { createDeadline } from "../../api/deadlines";
import Button from "../ui/Button";
import Field from "../ui/Field";
import DeadlineItem from "./DeadlineItem";

function AddForm({ documentId, onAdded }) {
  const { t, errorText } = useSettings();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [state, setState] = useState({ saving: false, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !date) return setState({ saving: false, error: t("deadlines.missing") });
    setState({ saving: true, error: null });
    try {
      onAdded(await createDeadline({ document: documentId, title: title.trim(), date }));
      setTitle("");
      setDate("");
      setState({ saving: false, error: null });
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }

  return (
    <form className="deadline-form" onSubmit={handleSubmit} noValidate>
      <h3>{t("deadlines.addTitle")}</h3>
      <Field
        id="new-deadline-title"
        label={t("deadlines.titleLabel")}
        value={title}
        maxLength={200}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Field
        id="new-deadline-date"
        type="date"
        label={t("deadlines.dateLabel")}
        value={date}
        onChange={(event) => setDate(event.target.value)}
        error={state.error}
      />
      <Button type="submit" loading={state.saving}>
        {t("deadlines.add")}
      </Button>
    </form>
  );
}

export default function DocumentDeadlines({ doc }) {
  const { t } = useSettings();
  const [items, setItems] = useState(doc.deadlines);

  const replace = (updated) => setItems(items.map((item) => (item._id === updated._id ? updated : item)));
  const remove = (id) => setItems(items.filter((item) => item._id !== id));

  return (
    <section className="document-deadlines" aria-labelledby="deadlines-title">
      <h2 id="deadlines-title">{t("deadlines.ofPaper")}</h2>
      {items.length === 0 ? (
        <p>{t("deadlines.noneInPaper")}</p>
      ) : (
        <ul className="deadline-list">
          {items.map((deadline) => (
            <DeadlineItem key={deadline._id} deadline={deadline} onSaved={replace} onDeleted={remove} />
          ))}
        </ul>
      )}
      <AddForm documentId={doc._id} onAdded={(created) => setItems([...items, created])} />
    </section>
  );
}
