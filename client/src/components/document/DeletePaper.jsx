// The owner deletes a paper with everything attached to it (DELETE /documents/:id), after a
// confirm, then goes back to «مستنداتي». The privacy page promises this (P6-17, R-00).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { deleteDocument } from "../../api/documents";
import Button from "../ui/Button";

export default function DeletePaper({ doc }) {
  const { t, errorText } = useSettings();
  const navigate = useNavigate();
  const [state, setState] = useState({ deleting: false, error: null });

  async function handleDelete() {
    if (!window.confirm(t("document.deleteConfirm", { title: doc.title }))) return;
    setState({ deleting: true, error: null });
    try {
      await deleteDocument(doc._id);
      navigate("/documents");
    } catch (err) {
      setState({ deleting: false, error: errorText(err.code) });
    }
  }

  return (
    <section className="tool-panel tool-panel-danger" aria-labelledby="delete-paper-title">
      <h2 id="delete-paper-title">{t("document.deleteTitle")}</h2>
      <p className="field-hint">{t("document.deleteHint")}</p>
      <Button variant="secondary" loading={state.deleting} onClick={handleDelete}>
        {t("document.delete")}
      </Button>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
    </section>
  );
}
