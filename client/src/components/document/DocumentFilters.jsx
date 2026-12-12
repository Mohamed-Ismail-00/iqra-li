// P6-07: filters for «مستنداتي». Each change goes straight to the URL query (the page reads it).
import { useSettings } from "../../context/SettingsContext";
import { listDocumentTypes } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import "../ui/Field.css";
import "./DocumentFilters.css";

export const FILTER_NAMES = ["type", "status", "severity", "from", "to"];
const STATUSES = ["queued", "processing", "done", "failed"];
const SEVERITIES = ["high", "medium", "info", "none"];

function Select({ name, label, value, options, onChange }) {
  const { t } = useSettings();
  return (
    <div className="field">
      <label className="field-label" htmlFor={`filter-${name}`}>
        {label}
      </label>
      <select id={`filter-${name}`} className="field-input" value={value} onChange={onChange}>
        <option value="">{t("filters.all")}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function DocumentFilters({ filters, onChange }) {
  const { t, language } = useSettings();
  // Types are managed by the admin, so they come from the API; if that fails the filter is hidden.
  const types = useFetch(() => listDocumentTypes(), []);
  const typeOptions =
    types.status === "success"
      ? types.data.items.map((type) => ({
          value: type.key,
          label: language === "ar" ? type.nameAr : type.nameEn,
        }))
      : [];

  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });

  return (
    <form
      className="document-filters"
      role="search"
      aria-label={t("filters.label")}
      onSubmit={(event) => event.preventDefault()}
    >
      {typeOptions.length > 0 && (
        <Select
          name="type"
          label={t("filters.type")}
          value={filters.type}
          options={typeOptions}
          onChange={set("type")}
        />
      )}
      <Select
        name="status"
        label={t("filters.status")}
        value={filters.status}
        onChange={set("status")}
        options={STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
      />
      <Select
        name="severity"
        label={t("filters.severity")}
        value={filters.severity}
        onChange={set("severity")}
        options={SEVERITIES.map((value) => ({ value, label: t(`filters.severity_${value}`) }))}
      />
      <div className="field">
        <label className="field-label" htmlFor="filter-from">
          {t("filters.from")}
        </label>
        <input
          id="filter-from"
          className="field-input"
          type="date"
          value={filters.from}
          onChange={set("from")}
        />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="filter-to">
          {t("filters.to")}
        </label>
        <input id="filter-to" className="field-input" type="date" value={filters.to} onChange={set("to")} />
      </div>
    </form>
  );
}
