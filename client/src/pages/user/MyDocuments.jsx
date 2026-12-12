// The user's papers, newest first, with the four states (lecture 6). P6-07 adds filters and links.
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { listDocuments } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import RiskBadge from "../../components/document/RiskBadge";
import "./MyDocuments.css";

const LIMIT = 10;

function DocumentRow({ doc }) {
  const { t, formatDate, formatNumber } = useSettings();
  const severity = doc.highestSeverity && doc.highestSeverity !== "none" ? doc.highestSeverity : null;
  const typeKey = doc.type ? doc.type.key : null;

  return (
    <li className={severity ? `my-documents-row my-documents-row-${severity}` : "my-documents-row"}>
      <h2 className="my-documents-title">
        <Link to={`/documents/${doc._id}`}>{doc.title}</Link>
      </h2>
      <p className="my-documents-meta">
        {typeKey && <span>{t(`types.${typeKey}`)}</span>}
        <span>{t(`status.${doc.status}`)}</span>
        <span>{t("papers.pages", { count: formatNumber(doc.pageCount) })}</span>
        <span>{t("papers.uploadedOn", { date: formatDate(doc.createdAt) })}</span>
      </p>
      {severity && <RiskBadge severity={severity} />}
    </li>
  );
}

export default function MyDocuments() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const { status, data, error, retry } = useFetch(() => listDocuments({ page, limit: LIMIT }), [page]);

  let content;
  if (status === "loading") content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0)
    content = (
      <EmptyState message={t("papers.empty")}>
        <Link className="button button-primary" to="/upload">
          {t("upload.title")}
        </Link>
      </EmptyState>
    );
  else {
    content = (
      <>
        <ul className="my-documents-list">
          {data.items.map((doc) => (
            <DocumentRow key={doc._id} doc={doc} />
          ))}
        </ul>
        <Pagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          onChange={(next) => setSearchParams({ page: next })}
        />
      </>
    );
  }

  return (
    <section className="page">
      <h1>{t("papers.title")}</h1>
      {content}
    </section>
  );
}
