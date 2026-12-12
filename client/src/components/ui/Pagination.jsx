// Previous / next with "Page 2 of 7" (lists use server pagination, PLAN.en.md 5.2).
import { useSettings } from "../../context/SettingsContext";
import Icon from "./Icon";
import "./Pagination.css";

export default function Pagination({ page, limit, total, onChange }) {
  const { t } = useSettings();
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (totalPages === 1) return null;

  return (
    <nav className="pagination" aria-label={t("pagination.label")}>
      <button
        type="button"
        className="pagination-button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label={t("pagination.previous")}
      >
        <Icon name="previous" />
      </button>
      <span className="pagination-status" aria-live="polite">
        {t("pagination.pageOf", { page, total: totalPages })}
      </span>
      <button
        type="button"
        className="pagination-button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={t("pagination.next")}
      >
        <Icon name="next" />
      </button>
    </nav>
  );
}
