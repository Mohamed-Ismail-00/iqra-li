// P6-09: request a legal review of an analyzed paper and follow its status. One open or claimed
// request at a time; a finished one can be followed by a new request.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { requestReview } from "../../api/reviews";
import Button from "../ui/Button";
import "../ui/Field.css";
import "./SharePanel.css";
import "./AskQuestion.css";

function RequestForm({ documentId, onCreated }) {
  const { t, errorText } = useSettings();
  const [note, setNote] = useState("");
  const [state, setState] = useState({ saving: false, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    setState({ saving: true, error: null });
    try {
      onCreated(await requestReview(documentId, note.trim()));
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }

  return (
    <form className="share-form" onSubmit={handleSubmit} noValidate>
      <label className="field-label" htmlFor="review-note">
        {t("review.noteLabel")}
      </label>
      <textarea
        id="review-note"
        className="field-input ask-input"
        rows={3}
        maxLength={500}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" loading={state.saving}>
        {t("review.submit")}
      </Button>
    </form>
  );
}

export default function ReviewPanel({ doc }) {
  const { t } = useSettings();
  const [request, setRequest] = useState(doc.reviewRequest);
  const [justSent, setJustSent] = useState(false);
  const active = request && request.status !== "done";

  function handleCreated(created) {
    setRequest(created);
    setJustSent(true);
  }

  return (
    <section className="share" aria-labelledby="review-title">
      <h2 id="review-title">{t("review.title")}</h2>
      <p role="status">{justSent ? t("review.sent") : ""}</p>
      {request && (
        <p>
          {t("review.statusLabel")} <strong>{t(`review.status_${request.status}`)}</strong>{" "}
          <Link to={`/reviews/${request._id}`}>{t("review.open")}</Link>
        </p>
      )}
      {!active && (
        <>
          <p className="share-hint">{t("review.hint")}</p>
          <RequestForm documentId={doc._id} onCreated={handleCreated} />
        </>
      )}
    </section>
  );
}
