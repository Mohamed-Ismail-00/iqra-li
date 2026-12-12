// P6-08 «مشارَك معايا»: papers others shared with me, read-only. I can remove one from my list.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { deleteShare, listSharedWithMe } from "../../api/shares";
import useFetch from "../../hooks/useFetch";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import "./MyDocuments.css";

const LIMIT = 10;

function SharedRow({ share, onRemoved }) {
  const { t, errorText, formatDate } = useSettings();
  const [error, setError] = useState(null);
  const doc = share.document;

  async function remove() {
    try {
      await deleteShare(share._id);
      onRemoved();
    } catch (err) {
      setError(errorText(err.code));
    }
  }

  return (
    <li className="my-documents-row">
      <h2 className="my-documents-title">
        <Link to={`/documents/${doc._id}`} dir="auto">
          {doc.title}
        </Link>
      </h2>
      <p className="my-documents-meta">
        <span>{t("shared.from", { name: share.owner.name })}</span>
        <span>{t("shared.on", { date: formatDate(share.createdAt) })}</span>
      </p>
      <Button variant="text" onClick={remove}>
        {t("shared.remove")}
      </Button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}

export default function SharedWithMe() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const { status, data, error, retry } = useFetch(() => listSharedWithMe({ page, limit: LIMIT }), [page]);

  let content;
  if (status === "loading") content = <Skeleton rows={3} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else if (data.items.length === 0) content = <EmptyState message={t("shared.empty")} />;
  else {
    content = (
      <>
        <ul className="my-documents-list">
          {data.items.map((share) => (
            <SharedRow key={share._id} share={share} onRemoved={retry} />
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
      <h1>{t("shared.title")}</h1>
      {content}
    </section>
  );
}
