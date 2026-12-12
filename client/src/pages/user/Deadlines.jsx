// P6-06 «مواعيدي»: deadlines that need a date first, then the upcoming ones from today, by date.
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { listDeadlines } from "../../api/deadlines";
import useFetch from "../../hooks/useFetch";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import DeadlineItem from "../../components/deadlines/DeadlineItem";

const LIMIT = 10;

// Today as "2026-12-12" in the person's own time zone.
function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

async function loadDeadlines(page) {
  const [unconfirmed, upcoming] = await Promise.all([
    listDeadlines({ limit: 50, filters: { needsConfirmation: true } }),
    listDeadlines({ page, limit: LIMIT, filters: { from: today(), needsConfirmation: false } }),
  ]);
  return { unconfirmed, upcoming };
}

function DeadlineGroup({ title, items, onChange }) {
  return (
    <section className="deadline-group">
      <h2>{title}</h2>
      <ul className="deadline-list">
        {items.map((deadline) => (
          <DeadlineItem
            key={deadline._id}
            deadline={deadline}
            showDocument
            onSaved={onChange}
            onDeleted={onChange}
          />
        ))}
      </ul>
    </section>
  );
}

export default function Deadlines() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const { status, data, error, retry } = useFetch(() => loadDeadlines(page), [page]);

  let content;
  if (status === "loading" && !data) content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.unconfirmed.total === 0 && data.upcoming.total === 0) {
    content = (
      <EmptyState message={t("deadlines.empty")}>
        <Link className="button button-primary" to="/upload">
          {t("upload.title")}
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <>
        {data.unconfirmed.total > 0 && (
          <DeadlineGroup title={t("deadlines.unconfirmed")} items={data.unconfirmed.items} onChange={retry} />
        )}
        {data.upcoming.total > 0 && (
          <DeadlineGroup title={t("deadlines.upcoming")} items={data.upcoming.items} onChange={retry} />
        )}
        <Pagination
          page={data.upcoming.page}
          limit={data.upcoming.limit}
          total={data.upcoming.total}
          onChange={(next) => setSearchParams({ page: next })}
        />
      </>
    );
  }

  return (
    <section className="page">
      <h1>{t("deadlines.title")}</h1>
      {content}
    </section>
  );
}
