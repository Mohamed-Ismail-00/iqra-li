// P6-14: the four dashboard charts (Recharts). Colors come from CSS (ChartCard.css), so they follow
// the theme: --brand for one series, the three severity colors only for the risk chart (design.md 6).
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSettings } from "../../context/SettingsContext";
import ChartCard from "./ChartCard";

const SEVERITIES = ["high", "medium", "info"];
// The bars and the line draw in once (R-06), unless the device asks for reduced motion.
const ANIMATE = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const TOOLTIP = {
  contentStyle: { background: "var(--paper)", border: "1px solid var(--rule-strong)", borderRadius: 4 },
  itemStyle: { color: "var(--ink)" },
  labelStyle: { color: "var(--ink)" },
  cursor: false,
};

function useChartText() {
  const { t, language, formatDate, formatNumber } = useSettings();
  const percent = (ratio) => t("admin.percent", { n: formatNumber(Math.round(ratio * 100)) });
  const nameOf = (item) => (language === "ar" ? item.nameAr : item.nameEn);
  return { t, rtl: language === "ar", formatDate, formatNumber, percent, nameOf };
}

// The bold thing on the dashboard: the corrected-clause ratio, then its weekly line.
export function AccuracyChart({ accuracy }) {
  const { t, rtl, formatDate, formatNumber, percent } = useChartText();
  const data = accuracy.weekly.map((point) => ({
    week: formatDate(point.weekStart),
    value: Math.round(point.correctedRatio * 100),
  }));
  const lead = (
    <p className="chart-card-lead">
      <span className="chart-card-figure">{percent(accuracy.correctedRatio)}</span>{" "}
      {t("admin.accuracyText", {
        corrected: formatNumber(accuracy.corrected),
        clauses: formatNumber(accuracy.clauses),
        docs: formatNumber(accuracy.reviewedDocuments),
      })}
    </p>
  );
  return (
    <ChartCard
      id="chart-accuracy"
      title={t("admin.accuracyTitle")}
      bold
      lead={lead}
      empty={accuracy.clauses === 0}
      emptyText={t("admin.accuracyEmpty")}
      columns={[t("admin.week"), t("admin.accuracyWeekly")]}
      rows={accuracy.weekly.map((point) => [formatDate(point.weekStart), percent(point.correctedRatio)])}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={data}
          margin={{ top: 16, right: 24, bottom: 8, left: 24 }}
          accessibilityLayer={false}
        >
          <CartesianGrid vertical={false} />
          <XAxis dataKey="week" reversed={rtl} />
          <YAxis domain={[0, 100]} unit="%" orientation={rtl ? "right" : "left"} width={48} />
          <Tooltip {...TOOLTIP} formatter={(value) => [`${value}%`, t("admin.accuracyWeekly")]} />
          <Line dataKey="value" className="chart-line" isAnimationActive={ANIMATE} animationDuration={700} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function TypesChart({ items }) {
  const { t, rtl, formatNumber, nameOf } = useChartText();
  const data = items.map((item) => ({ name: nameOf(item), count: item.count }));
  return (
    <ChartCard
      id="chart-types"
      title={t("admin.typesTitle")}
      empty={data.every((row) => row.count === 0)}
      columns={[t("admin.name"), t("admin.count")]}
      rows={data.map((row) => [row.name, formatNumber(row.count)])}
    >
      <ResponsiveContainer width="100%" height={data.length * 36 + 40}>
        <BarChart data={data} layout="vertical" margin={{ right: 16, left: 16 }} accessibilityLayer={false}>
          <CartesianGrid horizontal={false} />
          <XAxis type="number" allowDecimals={false} reversed={rtl} />
          <YAxis type="category" dataKey="name" orientation={rtl ? "right" : "left"} width={96} />
          <Tooltip {...TOOLTIP} formatter={(value) => [value, t("admin.count")]} />
          <Bar
            dataKey="count"
            className="chart-ink"
            barSize={20}
            isAnimationActive={ANIMATE}
            animationDuration={700}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// Each bar always has the color and the word next to it in the legend (design.md 5.6).
function SeverityLegend() {
  const { t } = useSettings();
  return (
    <ul className="chart-legend">
      {SEVERITIES.map((severity) => (
        <li key={severity}>
          <span className={`chart-legend-swatch chart-legend-${severity}`} aria-hidden="true" />
          {t(`severity.${severity}`)}
        </li>
      ))}
    </ul>
  );
}

export function RisksChart({ items }) {
  const { t, rtl, formatNumber, nameOf } = useChartText();
  const data = items.map((item) => ({
    name: nameOf(item),
    high: item.high,
    medium: item.medium,
    info: item.info,
  }));
  return (
    <ChartCard
      id="chart-risks"
      title={t("admin.risksTitle")}
      empty={data.every((row) => row.high + row.medium + row.info === 0)}
      legend={<SeverityLegend />}
      columns={[t("admin.name"), ...SEVERITIES.map((severity) => t(`severity.${severity}`))]}
      rows={data.map((row) => [row.name, ...SEVERITIES.map((severity) => formatNumber(row[severity]))])}
    >
      <ResponsiveContainer width="100%" height={data.length * 32 + 40}>
        <BarChart data={data} layout="vertical" margin={{ right: 16, left: 16 }} accessibilityLayer={false}>
          <CartesianGrid horizontal={false} />
          <XAxis type="number" allowDecimals={false} reversed={rtl} />
          <YAxis type="category" dataKey="name" orientation={rtl ? "right" : "left"} width={112} />
          <Tooltip {...TOOLTIP} />
          {SEVERITIES.map((severity) => (
            <Bar
              key={severity}
              dataKey={severity}
              name={t(`severity.${severity}`)}
              stackId="severity"
              className={`chart-${severity}`}
              barSize={18}
              isAnimationActive={ANIMATE}
              animationDuration={700}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function TimeChart({ time }) {
  const { t, rtl, formatDate, formatNumber } = useChartText();
  const data = time.weekly.map((point) => ({
    week: formatDate(point.weekStart),
    seconds: Math.round(point.averageMs / 1000),
  }));
  const lead = (
    <p className="chart-card-lead">
      {t("admin.timeText", {
        seconds: formatNumber(Math.round(time.averageMs / 1000)),
        docs: formatNumber(time.documents),
      })}
    </p>
  );
  return (
    <ChartCard
      id="chart-time"
      title={t("admin.timeTitle")}
      lead={lead}
      empty={time.documents === 0}
      columns={[t("admin.week"), t("admin.seconds")]}
      rows={data.map((row) => [row.week, formatNumber(row.seconds)])}
    >
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 16, right: 24, left: 24 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="week" reversed={rtl} />
          <YAxis allowDecimals={false} orientation={rtl ? "right" : "left"} width={48} />
          <Tooltip {...TOOLTIP} formatter={(value) => [value, t("admin.seconds")]} />
          <Bar
            dataKey="seconds"
            className="chart-ink"
            barSize={28}
            isAnimationActive={ANIMATE}
            animationDuration={700}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
