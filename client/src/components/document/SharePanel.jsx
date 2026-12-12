// P6-08: the owner shares the paper read-only by email, sees who has it, and stops a share.
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { deleteShare, listDocumentShares, shareDocument } from "../../api/shares";
import useFetch from "../../hooks/useFetch";
import { checkEmail } from "../../utils/validators";
import Button from "../ui/Button";
import Field from "../ui/Field";
import ErrorState from "../ui/ErrorState";
import "./SharePanel.css";

function ShareList({ shares, onRemoved }) {
  const { t, errorText } = useSettings();
  const [error, setError] = useState(null);

  async function stop(share) {
    try {
      await deleteShare(share._id);
      onRemoved(share._id);
    } catch (err) {
      setError(errorText(err.code));
    }
  }

  if (shares.length === 0) return <p>{t("share.none")}</p>;
  return (
    <>
      <ul className="share-list">
        {shares.map((share) => (
          <li key={share._id} className="share-item">
            <span>
              {share.viewer.name} <span className="share-email">{share.viewer.email}</span>
            </span>
            <Button variant="text" onClick={() => stop(share)}>
              {t("share.stop")}
            </Button>
          </li>
        ))}
      </ul>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

export default function SharePanel({ documentId }) {
  const { t, errorText } = useSettings();
  const list = useFetch(() => listDocumentShares(documentId), [documentId]);
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ saving: false, error: null, done: null });

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = checkEmail(email);
    if (problem) return setState({ saving: false, error: t(problem), done: null });
    setState({ saving: true, error: null, done: null });
    try {
      const share = await shareDocument(documentId, email.trim());
      setEmail("");
      setState({ saving: false, error: null, done: t("share.done", { name: share.viewer.name }) });
      list.retry();
    } catch (err) {
      setState({ saving: false, error: errorText(err.code), done: null });
    }
  }

  return (
    <section className="share" aria-labelledby="share-title">
      <h2 id="share-title">{t("share.title")}</h2>
      <p className="share-hint">{t("share.hint")}</p>
      <form className="share-form" onSubmit={handleSubmit} noValidate>
        <Field
          id="share-email"
          type="email"
          label={t("share.emailLabel")}
          value={email}
          autoComplete="off"
          onChange={(event) => setEmail(event.target.value)}
          error={state.error}
        />
        <Button type="submit" loading={state.saving}>
          {t("share.submit")}
        </Button>
      </form>
      <p role="status">{state.done}</p>
      <h3>{t("share.with")}</h3>
      {list.status === "loading" && !list.data && <p>{t("app.loading")}</p>}
      {list.status === "error" && <ErrorState code={list.error} onRetry={list.retry} />}
      {list.data && <ShareList shares={list.data.items} onRemoved={list.retry} />}
    </section>
  );
}
