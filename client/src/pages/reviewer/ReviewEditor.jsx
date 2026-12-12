// P6-12 / P6-13: the reviewer's work on one claimed request: correct each clause, add a missed one,
// chat with the owner, then finish. After finishing only the chat history stays (FR-36).
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { getReview, listRiskCategories, updateReviewStatus } from "../../api/reviews";
import { getDocument } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Skeleton from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import RiskBadge from "../../components/document/RiskBadge";
import ClauseEditor from "../../components/review/ClauseEditor";
import ReviewChat from "../../components/review/ReviewChat";
import { clauseMark } from "../../utils/clauses";
import "../user/DocumentView.css";
import "./ReviewEditor.css";

// The paper and the category list, needed only while the request is claimed.
async function loadWork(request) {
  if (request.status !== "claimed") return { request, doc: null, categories: [] };
  const [doc, categories] = await Promise.all([getDocument(request.document), listRiskCategories()]);
  return { request, doc, categories: categories.items };
}

function ClauseList({ doc, categories }) {
  const { t } = useSettings();
  const [clauses, setClauses] = useState(doc.clauses);
  const replace = (saved) =>
    setClauses((list) =>
      list.some((item) => item._id === saved._id)
        ? list.map((item) => (item._id === saved._id ? saved : item))
        : [...list, saved],
    );
  const pageCount = doc.pages.length || doc.pageCount;

  return (
    <section aria-labelledby="editor-clauses">
      <h2 id="editor-clauses">{t("editor.clauses")}</h2>
      <ol className="review-editor-list">
        {clauses.map((clause) => (
          <li key={clause._id}>
            <details className="review-editor-item">
              <summary>
                <RiskBadge severity={clauseMark(clause)} />
                <span>{t("document.clause", { n: clause.order })}</span>
                {clause.corrected && <span className="review-editor-corrected">{t("editor.corrected")}</span>}
              </summary>
              <blockquote className="review-editor-text" dir="auto">
                {clause.text}
              </blockquote>
              <ClauseEditor clause={clause} categories={categories} onSaved={replace} />
            </details>
          </li>
        ))}
      </ol>
      <h2>{t("editor.addTitle")}</h2>
      <ClauseEditor documentId={doc._id} pageCount={pageCount} categories={categories} onSaved={replace} />
    </section>
  );
}

function FinishButton({ request, onDone }) {
  const { t, errorText } = useSettings();
  const [state, setState] = useState({ saving: false, error: null });

  async function handleFinish() {
    if (!window.confirm(t("editor.finishConfirm"))) return;
    setState({ saving: true, error: null });
    try {
      onDone(await updateReviewStatus(request._id, "done"));
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }

  return (
    <div className="review-editor-finish">
      <Button loading={state.saving} onClick={handleFinish}>
        {t("editor.finish")}
      </Button>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
    </div>
  );
}

export default function ReviewEditor() {
  const { t } = useSettings();
  const { id } = useParams();
  const work = useFetch(() => getReview(id).then(loadWork), [id]);
  const [request, setRequest] = useState(null);
  useEffect(() => {
    if (work.data) setRequest(work.data.request);
  }, [work.data]);

  let content;
  if (work.status === "loading" || (work.data && !request))
    content = <Skeleton rows={4} label={t("app.loading")} />;
  else if (work.status === "error") content = <ErrorState code={work.error} onRetry={work.retry} />;
  else {
    const claimed = request.status === "claimed";
    content = (
      <>
        <p>
          {t("review.statusLabel")} <strong>{t(`review.status_${request.status}`)}</strong>
          {request.status === "done" && ` · ${t("editor.correctedCount", { n: request.correctedCount })}`}
        </p>
        {request.note && (
          <p>
            {t("reviewer.noteLabel")} <bdi>{request.note}</bdi>
          </p>
        )}
        {claimed && (
          <p>
            <Link to={`/documents/${request.document}`}>{t("editor.openPaper")}</Link>
          </p>
        )}
        {claimed && <ClauseList doc={work.data.doc} categories={work.data.categories} />}
        <ReviewChat request={request} />
        {claimed && <FinishButton request={request} onDone={setRequest} />}
      </>
    );
  }

  return (
    <section className="page">
      <Link className="document-view-back" to="/reviewer?view=mine">
        <Icon name="previous" size={18} />
        {t("reviewer.view_mine")}
      </Link>
      <h1 dir="auto">{request ? request.documentTitle : t("editor.title")}</h1>
      {content}
    </section>
  );
}
