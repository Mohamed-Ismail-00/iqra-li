// Live analysis progress (P6-01, PLAN.en.md 5.4): Ably events for this document update the bar and
// the sentence in an aria-live region. The same state is stored on the document, so a reload or a
// missed event shows the same thing; a slow check every 15 s covers a dropped connection.
import { useEffect, useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { useRealtime } from "../../context/RealtimeContext";
import { getDocument, retryDocument } from "../../api/documents";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import "./AnalysisProgress.css";

const CHECK_EVERY_MS = 15000;

function progressText(t, state) {
  if (state.status === "queued" || !state.stage) return t("progress.queued");
  if (state.stage === "ocr" && state.page) {
    return t("progress.ocr", { page: state.page, total: state.totalPages });
  }
  if (state.stage === "ocr") return t("progress.ocrStart");
  return t(`progress.${state.stage}`);
}

export default function AnalysisProgress({ doc, onDone }) {
  const { t, errorText } = useSettings();
  const { userChannel } = useRealtime();
  const [state, setState] = useState(doc);
  const [retrying, setRetrying] = useState(false);
  const documentId = doc._id;

  useEffect(() => {
    if (!userChannel) return;
    const mine = (message) => message.data && message.data.documentId === documentId;
    const onProgress = (message) => {
      if (mine(message)) setState((old) => ({ ...old, status: "processing", ...message.data }));
    };
    const onFinished = (message) => mine(message) && onDone();
    const onFailed = (message) => {
      if (mine(message)) setState((old) => ({ ...old, status: "failed", errorCode: message.data.code }));
    };
    userChannel.subscribe("analysis:progress", onProgress);
    userChannel.subscribe("analysis:done", onFinished);
    userChannel.subscribe("analysis:failed", onFailed);
    return () => {
      userChannel.unsubscribe("analysis:progress", onProgress);
      userChannel.unsubscribe("analysis:done", onFinished);
      userChannel.unsubscribe("analysis:failed", onFailed);
    };
  }, [userChannel, documentId, onDone]);

  useEffect(() => {
    if (state.status === "failed") return;
    const timer = setInterval(async () => {
      const fresh = await getDocument(documentId).catch(() => null);
      if (fresh && fresh.status === "done") onDone();
      else if (fresh) setState((old) => ({ ...old, ...fresh, page: old.page }));
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [state.status, documentId, onDone]);

  async function handleRetry() {
    setRetrying(true);
    try {
      const fresh = await retryDocument(documentId);
      setState({ ...fresh, page: null });
    } catch (err) {
      setState((old) => ({ ...old, errorCode: err.code || "UNKNOWN" }));
    } finally {
      setRetrying(false);
    }
  }

  if (state.status === "failed") {
    return (
      <div className="analysis-progress" role="alert">
        <p className="analysis-progress-error">
          <Icon name="high" />
          {errorText(state.errorCode)}
        </p>
        <Button variant="secondary" loading={retrying} onClick={handleRetry}>
          {t("states.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="analysis-progress">
      <div className="analysis-progress-scan" aria-hidden="true">
        <span className="analysis-progress-line" />
        <span className="analysis-progress-line" />
        <span className="analysis-progress-line" />
        <span className="analysis-progress-line" />
        <span className="analysis-progress-light" />
      </div>
      <p aria-live="polite">{progressText(t, state)}</p>
      <div
        className="analysis-progress-track"
        role="progressbar"
        aria-label={t("progress.label")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={state.percent || 0}
      >
        <div className="analysis-progress-bar" style={{ inlineSize: `${state.percent || 0}%` }} />
      </div>
    </div>
  );
}
