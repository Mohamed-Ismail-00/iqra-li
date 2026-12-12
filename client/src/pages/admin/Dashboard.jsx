// P6-14: the admin dashboard. Totals only (no paper content) for a date range kept in the URL.
// Loaded with React.lazy (routes.jsx) because it is the only page that needs Recharts.
import { useSearchParams } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { getDashboard } from "../../api/admin";
import useFetch from "../../hooks/useFetch";
import useCountUp from "../../hooks/useCountUp";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import { AccuracyChart, RisksChart, TimeChart, TypesChart } from "../../components/charts/AdminCharts";
import "../../components/ui/Field.css";
import "./Dashboard.css";

const OVERVIEW = ["documents", "documentsDone", "documentsFailed", "openReviews", "users", "reviewers"];

function RangeFilter({ range, onChange }) {
  const { t } = useSettings();
  const set = (name) => (event) => onChange({ ...range, [name]: event.target.value });
  return (
    <form className="dashboard-range" aria-label={t("admin.rangeLabel")} onSubmit={(e) => e.preventDefault()}>
      <div className="field">
        <label className="field-label" htmlFor="range-from">
          {t("filters.from")}
        </label>
        <input
          id="range-from"
          className="field-input"
          type="date"
          max={range.to || undefined}
          value={range.from}
          onChange={set("from")}
        />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="range-to">
          {t("filters.to")}
        </label>
        <input
          id="range-to"
          className="field-input"
          type="date"
          min={range.from || undefined}
          value={range.to}
          onChange={set("to")}
        />
      </div>
      {(range.from || range.to) && (
        <Button variant="text" onClick={() => onChange({ from: "", to: "" })}>
          {t("admin.clearRange")}
        </Button>
      )}
    </form>
  );
}

// One overview number counts up from 0 when the dashboard opens (R-06).
function CountUp({ value }) {
  const { formatNumber } = useSettings();
  return formatNumber(useCountUp(value, true));
}

function Overview({ overview }) {
  const { t } = useSettings();
  return (
    <section aria-labelledby="overview-title">
      <h2 id="overview-title" className="visually-hidden">
        {t("admin.overviewTitle")}
      </h2>
      <dl className="dashboard-numbers">
        {OVERVIEW.map((name) => (
          <div key={name}>
            <dt>{t(`admin.${name}`)}</dt>
            <dd>
              <CountUp value={overview[name]} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function Dashboard() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const range = { from: searchParams.get("from") || "", to: searchParams.get("to") || "" };
  const { status, data, error, retry } = useFetch(() => getDashboard(range), [range.from, range.to]);

  function setRange(next) {
    const query = {};
    if (next.from) query.from = next.from;
    if (next.to) query.to = next.to;
    setSearchParams(query);
  }

  let content;
  if (status === "loading" && !data) content = <Skeleton rows={6} label={t("app.loading")} />;
  else if (status === "error") content = <ErrorState code={error} onRetry={retry} />;
  else {
    content = (
      <>
        <Overview overview={data.overview} />
        <AccuracyChart accuracy={data.accuracy} />
        <div className="dashboard-pair">
          <TypesChart items={data.types} />
          <RisksChart items={data.risks} />
        </div>
        <TimeChart time={data.time} />
      </>
    );
  }

  return (
    <section className="page dashboard" aria-busy={status === "loading"}>
      <h1>{t("admin.title")}</h1>
      <p className="dashboard-privacy">{t("admin.privacy")}</p>
      <RangeFilter range={range} onChange={setRange} />
      {content}
    </section>
  );
}
