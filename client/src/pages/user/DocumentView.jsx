// P6-02: one paper. While it is analyzed: live progress. When done: the summary with a mark per
// severity, the page with boxes, and the clause cards; a box opens its card and a card's
// "Show me on the page" goes back to its box (design.md 4.1). Under them the owner's tools: ask,
// deadlines, legal review and sharing (P6-04 to P6-09); a viewer of a share only reads.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { getDocument } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import { clauseMark, countMarks } from "../../utils/clauses";
import Skeleton from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import Icon from "../../components/ui/Icon";
import AnalysisProgress from "../../components/document/AnalysisProgress";
import PageViewer from "../../components/document/PageViewer";
import ClauseCard from "../../components/document/ClauseCard";
import ListenButton from "../../components/document/ListenButton";
import AskQuestion from "../../components/document/AskQuestion";
import ReviewPanel from "../../components/document/ReviewPanel";
import SharePanel from "../../components/document/SharePanel";
import DocumentDeadlines from "../../components/deadlines/DocumentDeadlines";
import "./DocumentView.css";

const MARKS = ["high", "medium", "info", "uncertain"];

function Summary({ doc, clauses }) {
  const { t, formatDate, formatNumber } = useSettings();
  const counts = countMarks(clauses);
  return (
    <section className="document-view-summary" aria-labelledby="summary-title">
      <h2 id="summary-title">{t("document.summary")}</h2>
      {doc.summary && (
        <p lang={doc.language} dir="auto">
          {doc.summary}
        </p>
      )}
      <ul className="document-view-counts" aria-label={t("document.countsLabel")}>
        {MARKS.filter((mark) => counts[mark] > 0).map((mark) => (
          <li key={mark} className={`document-view-count document-view-count-${mark}`}>
            <Icon name={mark} size={18} />
            {t(`severity.${mark}`)} {formatNumber(counts[mark])}
          </li>
        ))}
      </ul>
      {doc.obligations && doc.obligations.length > 0 && (
        <>
          <h3>{t("document.obligations")}</h3>
          <ul className="document-view-obligations" lang={doc.language} dir="auto">
            {doc.obligations.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </>
      )}
      {doc.summary && (
        <ListenButton text={[doc.summary, ...(doc.obligations || [])].join(". ")} language={doc.language} />
      )}
      <p className="document-view-retention">{t("document.retention", { date: formatDate(doc.deleteAt) })}</p>
    </section>
  );
}

// Moves to an element after React drew it: "box-c3" on the page or "card-c3" in the list.
function useJump() {
  const [target, setTarget] = useState(null);
  useEffect(() => {
    if (!target) return;
    const element = document.getElementById(target);
    if (element) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (element.scrollIntoView)
        element.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
      element.focus({ preventScroll: true });
    }
    setTarget(null);
  }, [target]);
  return setTarget;
}

function ReadyDocument({ doc }) {
  const { t } = useSettings();
  const [pageNumber, setPageNumber] = useState(1);
  const [openKey, setOpenKey] = useState(null);
  const jumpTo = useJump();
  const marked = doc.clauses.filter((clause) => clauseMark(clause));
  const pageHasBoxes = (n) =>
    doc.pages.some((page) => page.number === n && page.lines.some((line) => line.box));

  function openFromBox(clause) {
    setOpenKey(clause.key);
    jumpTo(`card-${clause.key}`);
  }

  function showOnPage(clause) {
    setPageNumber(clause.page);
    jumpTo(`box-${clause.key}`);
  }

  function showCard(key) {
    setOpenKey(key);
    jumpTo(`card-${key}`);
  }

  return (
    <>
      <div className="document-view-grid">
        <Summary doc={doc} clauses={marked} />
        <section className="document-view-page" aria-label={t("document.pageLabel")}>
          <PageViewer
            doc={doc}
            pageNumber={pageNumber}
            onPageChange={setPageNumber}
            clauses={marked}
            selectedKey={openKey}
            onSelect={openFromBox}
          />
        </section>
        <section className="document-view-cards" aria-labelledby="cards-title">
          <h2 id="cards-title">{t("document.clauses")}</h2>
          {marked.length === 0 ? (
            <EmptyState message={t("document.noRisk")} />
          ) : (
            marked.map((clause) => (
              <ClauseCard
                key={clause.key}
                clause={clause}
                language={doc.language}
                open={openKey === clause.key}
                onToggle={() => setOpenKey(openKey === clause.key ? null : clause.key)}
                onShowOnPage={showOnPage}
                canShowOnPage={pageHasBoxes(clause.page) && clause.lineStart !== null}
              />
            ))
          )}
        </section>
      </div>
      {doc.access === "viewer" && <p className="document-view-note">{t("shared.readOnly")}</p>}
      {doc.access === "owner" && (
        <div className="document-view-tools">
          <AskQuestion
            doc={doc}
            hasCard={(key) => marked.some((clause) => clause.key === key)}
            onShowClause={showCard}
          />
          <DocumentDeadlines doc={doc} />
          <ReviewPanel doc={doc} />
          <SharePanel documentId={doc._id} />
        </div>
      )}
    </>
  );
}

export default function DocumentView() {
  const { t } = useSettings();
  const { id } = useParams();
  const { status, data, error, retry } = useFetch(() => getDocument(id), [id]);

  let content;
  if (status === "loading" && !data) content = <Skeleton rows={4} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.status === "done") content = <ReadyDocument doc={data} />;
  else content = <AnalysisProgress doc={data} onDone={retry} />;

  return (
    <section className="page document-view">
      {data && data.access === "reviewer" ? (
        <Link className="document-view-back" to={`/reviewer/requests/${data.reviewRequest._id}`}>
          <Icon name="previous" size={18} />
          {t("editor.back")}
        </Link>
      ) : (
        <Link className="document-view-back" to="/documents">
          <Icon name="previous" size={18} />
          {t("nav.myPapers")}
        </Link>
      )}
      <h1>{data ? data.title : t("document.title")}</h1>
      {content}
    </section>
  );
}
