// P6-09 «طلبات المراجعة»: the user's review requests with their status, newest first.
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { listMyReviews } from "../../api/reviews";
import useFetch from "../../hooks/useFetch";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import "./MyDocuments.css";

const LIMIT = 10;

export default function Reviews() {
  const { t, formatDate } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const { status, data, error, retry } = useFetch(() => listMyReviews({ page, limit: LIMIT }), [page]);

  let content;
  if (status === "loading") content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0) content = <EmptyState message={t("review.empty")} />;
  else {
    content = (
      <>
        <ul className="my-documents-list">
          {data.items.map((request) => (
            <li key={request._id} className="my-documents-row">
              <h2 className="my-documents-title">
                <Link to={`/reviews/${request._id}`} dir="auto">
                  {request.documentTitle}
                </Link>
              </h2>
              <p className="my-documents-meta">
                <span>{t(`review.status_${request.status}`)}</span>
                <span>{t("review.requestedOn", { date: formatDate(request.createdAt) })}</span>
                {request.reviewer && <span>{t("review.reviewer", { name: request.reviewer.name })}</span>}
              </p>
            </li>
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
      <h1>{t("review.listTitle")}</h1>
      {content}
    </section>
  );
}
