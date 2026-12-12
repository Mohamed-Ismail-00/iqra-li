// P6-11: the reviewer's queue (open requests in their specialties) and the requests they took.
// Before claiming, a row shows only the type, page count, date and note (FR-32). Filters live in
// the URL query, like «مستنداتي».
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { listReviewerRequests, updateReviewStatus } from "../../api/reviews";
import { listDocumentTypes } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import "../../components/ui/Field.css";
import "../../components/document/DocumentFilters.css";
import "../user/MyDocuments.css";
import "./Queue.css";

const LIMIT = 10;
const FILTERS = ["type", "status", "from", "to"];

function FilterField({ id, label, children }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}

function QueueFilters({ view, filters, onChange }) {
  const { t, language } = useSettings();
  const types = useFetch(() => listDocumentTypes(), []);
  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });

  return (
    <form className="document-filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <FilterField id="queue-type" label={t("filters.type")}>
        <select id="queue-type" className="field-input" value={filters.type} onChange={set("type")}>
          <option value="">{t("filters.all")}</option>
          {types.status === "success" &&
            types.data.items.map((type) => (
              <option key={type.key} value={type.key}>
                {language === "ar" ? type.nameAr : type.nameEn}
              </option>
            ))}
        </select>
      </FilterField>
      {view === "mine" && (
        <FilterField id="queue-status" label={t("filters.status")}>
          <select id="queue-status" className="field-input" value={filters.status} onChange={set("status")}>
            <option value="">{t("filters.all")}</option>
            <option value="claimed">{t("review.status_claimed")}</option>
            <option value="done">{t("review.status_done")}</option>
          </select>
        </FilterField>
      )}
      <FilterField id="queue-from" label={t("filters.from")}>
        <input
          id="queue-from"
          className="field-input"
          type="date"
          value={filters.from}
          onChange={set("from")}
        />
      </FilterField>
      <FilterField id="queue-to" label={t("filters.to")}>
        <input id="queue-to" className="field-input" type="date" value={filters.to} onChange={set("to")} />
      </FilterField>
    </form>
  );
}

function ClaimButton({ request }) {
  const { t, errorText } = useSettings();
  const navigate = useNavigate();
  const [state, setState] = useState({ saving: false, error: null });

  async function handleClaim() {
    setState({ saving: true, error: null });
    try {
      await updateReviewStatus(request._id, "claimed");
      navigate(`/reviewer/requests/${request._id}`);
    } catch (err) {
      setState({ saving: false, error: errorText(err.code) });
    }
  }

  return (
    <>
      <Button variant="secondary" loading={state.saving} onClick={handleClaim}>
        {t("reviewer.claim")}
      </Button>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
    </>
  );
}

function QueueRow({ request, view }) {
  const { t, language, formatDate } = useSettings();
  const typeName = language === "ar" ? request.type.nameAr : request.type.nameEn;
  return (
    <li className="my-documents-row">
      <h2 className="my-documents-title" dir="auto">
        {view === "mine" ? (
          <Link to={`/reviewer/requests/${request._id}`} dir="auto">
            {request.documentTitle}
          </Link>
        ) : (
          typeName
        )}
      </h2>
      <p className="my-documents-meta">
        {view === "mine" && <span>{typeName}</span>}
        <span>{t("reviewer.pages", { n: request.pageCount })}</span>
        <span>{t("review.requestedOn", { date: formatDate(request.createdAt) })}</span>
        {view === "mine" && <span>{t(`review.status_${request.status}`)}</span>}
      </p>
      {request.note && (
        <p className="queue-note">
          {t("reviewer.noteLabel")} <bdi>{request.note}</bdi>
        </p>
      )}
      {view === "queue" && <ClaimButton request={request} />}
    </li>
  );
}

export default function Queue() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "mine" ? "mine" : "queue";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const filters = Object.fromEntries(FILTERS.map((name) => [name, searchParams.get(name) || ""]));
  const key = searchParams.toString();
  const { status, data, error, retry } = useFetch(
    () => listReviewerRequests({ view, page, limit: LIMIT, filters }),
    [key],
  );

  // Any change goes back to page 1; empty values are dropped from the URL.
  function setQuery(nextView, nextFilters, nextPage = 1) {
    const query = { view: nextView, page: nextPage };
    for (const [name, value] of Object.entries(nextFilters)) if (value) query[name] = value;
    setSearchParams(query);
  }

  let content;
  if (status === "loading") content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0) {
    content = <EmptyState message={t(view === "queue" ? "reviewer.emptyQueue" : "reviewer.emptyMine")} />;
  } else {
    content = (
      <>
        <ul className="my-documents-list">
          {data.items.map((request) => (
            <QueueRow key={request._id} request={request} view={view} />
          ))}
        </ul>
        <Pagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          onChange={(next) => setQuery(view, filters, next)}
        />
      </>
    );
  }

  return (
    <section className="page">
      <h1>{t("reviewer.title")}</h1>
      <div className="queue-views" role="group" aria-label={t("reviewer.viewLabel")}>
        {["queue", "mine"].map((name) => (
          <Button
            key={name}
            variant={view === name ? "primary" : "secondary"}
            aria-pressed={view === name}
            onClick={() => setQuery(name, { ...filters, status: "" })}
          >
            {t(`reviewer.view_${name}`)}
          </Button>
        ))}
      </div>
      <QueueFilters view={view} filters={filters} onChange={(next) => setQuery(view, next)} />
      {content}
    </section>
  );
}
