// One dashboard chart: its title, an optional lead line, the chart, and the same numbers as a table
// behind «اعرض الأرقام» for screen readers and anyone who wants exact values (design.md 6).
import { useSettings } from "../../context/SettingsContext";
import "./ChartCard.css";

export default function ChartCard({
  id,
  title,
  lead,
  empty,
  emptyText,
  legend,
  columns,
  rows,
  bold,
  children,
}) {
  const { t } = useSettings();
  return (
    <section className={bold ? "chart-card chart-card-bold" : "chart-card"} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {empty ? (
        <p className="chart-card-empty">{emptyText || t("admin.chartEmpty")}</p>
      ) : (
        <>
          {lead}
          <div className="chart-card-chart" aria-hidden="true">
            {children}
          </div>
          {legend}
          <details className="chart-card-numbers">
            <summary>{t("admin.showNumbers")}</summary>
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th scope="col" key={column}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, ...values]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {values.map((value, index) => (
                      <td key={index}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
