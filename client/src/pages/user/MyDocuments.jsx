// P6-07 «مستنداتي»: the user's papers, newest first, with server pagination and filters (type,
// status, highest severity, date range). Filters live in the URL query, so a refresh or a shared
// link keeps them.
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { listDocuments } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import RiskBadge from "../../components/document/RiskBadge";
import DocumentFilters, { FILTER_NAMES } from "../../components/document/DocumentFilters";
import "./MyDocuments.css";

const LIMIT = 10;

function DocumentRow({ doc }) {
  const { t, formatDate, formatNumber } = useSettings();
  const severity = doc.highestSeverity && doc.highestSeverity !== "none" ? doc.highestSeverity : null;
  const typeKey = doc.type ? doc.type.key : null;

  return (
    <li className={severity ? `my-documents-row my-documents-row-${severity}` : "my-documents-row"}>
      <h2 className="my-documents-title">
        <Link to={`/documents/${doc._id}`} dir="auto">
          {doc.title}
        </Link>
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

function readFilters(searchParams) {
  const filters = {};
  for (const name of FILTER_NAMES) filters[name] = searchParams.get(name) || "";
  return filters;
}

export default function MyDocuments() {
  const { t, formatNumber } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const filters = readFilters(searchParams);
  const filtered = FILTER_NAMES.some((name) => filters[name]);
  const { status, data, error, retry } = useFetch(
    () => listDocuments({ page, limit: LIMIT, filters }),
    [searchParams.toString()],
  );

  // A new filter starts again at page 1; empty values leave the URL.
  function changeFilters(next) {
    const query = {};
    for (const name of FILTER_NAMES) if (next[name]) query[name] = next[name];
    setSearchParams(query);
  }

  function changePage(next) {
    const query = Object.fromEntries(searchParams);
    setSearchParams({ ...query, page: next });
  }

  let content;
  if (status === "loading") content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0 && filtered)
    content = (
      <EmptyState message={t("papers.noMatch")}>
        <button type="button" className="button button-secondary" onClick={() => changeFilters({})}>
          {t("papers.clearFilters")}
        </button>
      </EmptyState>
    );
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
        <p className="my-documents-count" aria-live="polite">
          {t("papers.count", { count: formatNumber(data.total) })}
        </p>
        <ul className="my-documents-list">
          {data.items.map((doc) => (
            <DocumentRow key={doc._id} doc={doc} />
          ))}
        </ul>
        <Pagination page={data.page} limit={data.limit} total={data.total} onChange={changePage} />
      </>
    );
  }

  return (
    <section className="page">
      <h1>{t("papers.title")}</h1>
      <DocumentFilters filters={filters} onChange={changeFilters} />
      {content}
    </section>
  );
}
