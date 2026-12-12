// P6-06: one deadline. Edit its title and date; a relative deadline («خلال 15 يوم») is confirmed by
// giving it a date; «أضف لتقويمي» downloads an .ics file.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { deadlineIcsUrl, deleteDeadline, updateDeadline } from "../../api/deadlines";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Icon from "../ui/Icon";
import "./Deadlines.css";

// The API sends midnight UTC; noon local time shows the same day in every time zone.
export function deadlineDay(date) {
  return `${date.slice(0, 10)}T12:00:00`;
}

function EditForm({ deadline, onSaved, onCancel }) {
  const { t, errorText } = useSettings();
  const [title, setTitle] = useState(deadline.title);
  const [date, setDate] = useState(deadline.date ? deadline.date.slice(0, 10) : "");
  const [state, setState] = useState({ saving: false, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !date) return setState({ saving: false, error: t("deadlines.missing") });
    setState({ saving: true, error: null });
    try {
      onSaved(await updateDeadline(deadline._id, { title: title.trim(), date }));
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }

  const id = `deadline-${deadline._id}`;
  return (
    <form className="deadline-form" onSubmit={handleSubmit} noValidate>
      <Field
        id={`${id}-title`}
        label={t("deadlines.titleLabel")}
        value={title}
        maxLength={200}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Field
        id={`${id}-date`}
        type="date"
        label={t("deadlines.dateLabel")}
        value={date}
        hint={deadline.needsConfirmation ? deadline.relativeText : undefined}
        onChange={(event) => setDate(event.target.value)}
        error={state.error}
      />
      <div className="deadline-actions">
        <Button type="submit" loading={state.saving}>
          {deadline.needsConfirmation ? t("deadlines.confirm") : t("deadlines.save")}
        </Button>
        <Button variant="text" onClick={onCancel}>
          {t("states.cancel")}
        </Button>
      </div>
    </form>
  );
}

export default function DeadlineItem({ deadline, showDocument, onSaved, onDeleted }) {
  const { t, errorText, formatDate } = useSettings();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    if (!window.confirm(t("deadlines.deleteConfirm", { title: deadline.title }))) return;
    try {
      await deleteDeadline(deadline._id);
      onDeleted(deadline._id);
    } catch (err) {
      setError(errorText(err.code));
    }
  }

  function handleSaved(updated) {
    setEditing(false);
    onSaved(updated);
  }

  return (
    <li className={deadline.needsConfirmation ? "deadline deadline-unconfirmed" : "deadline"}>
      <h3 className="deadline-title">{deadline.title}</h3>
      <p className="deadline-meta">
        {deadline.date ? (
          <span className="deadline-date">{formatDate(deadlineDay(deadline.date))}</span>
        ) : (
          <span>{t("deadlines.needsDate", { text: deadline.relativeText || "" })}</span>
        )}
        {showDocument && <Link to={`/documents/${deadline.document}`}>{deadline.documentTitle}</Link>}
      </p>
      {editing ? (
        <EditForm deadline={deadline} onSaved={handleSaved} onCancel={() => setEditing(false)} />
      ) : (
        <div className="deadline-actions">
          {deadline.date && (
            <a
              className="button button-secondary"
              href={deadlineIcsUrl(deadline._id)}
              download="deadline.ics"
            >
              <Icon name="calendar" size={18} />
              {t("deadlines.addToCalendar")}
            </a>
          )}
          <Button variant={deadline.needsConfirmation ? "primary" : "text"} onClick={() => setEditing(true)}>
            {deadline.needsConfirmation ? t("deadlines.confirm") : t("deadlines.edit")}
          </Button>
          <Button variant="text" onClick={handleDelete}>
            {t("deadlines.delete")}
          </Button>
        </div>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
