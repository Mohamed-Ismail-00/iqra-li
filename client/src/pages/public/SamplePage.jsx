// P6-17 / R-04: the home page's one bold thing (design.md 1.5): a real analyzed page from the seed
// (fake data, copied from server/seed-data/analyzed-documents.json). When it scrolls into view the
// pen marks each risky line in turn, its note appears in the margin, then the stamp lands.
import { useSettings } from "../../context/SettingsContext";
import useInView from "../../hooks/useInView";
import RiskBadge from "../../components/document/RiskBadge";
import Stamp from "../../components/ui/Stamp";
import samples from "../../data/sample-pages.json";
import "./SamplePage.css";

const STEP = 450; // ms between two marks

function SampleClause({ clause, order }) {
  const { t } = useSettings();
  if (clause.severity === "none") return <p className="sample-line">{clause.text}</p>;
  return (
    <div className="sample-clause" style={{ "--delay": `${300 + order * STEP}ms` }}>
      <p className={`sample-line sample-mark sample-mark-${clause.severity}`}>{clause.text}</p>
      <div className={`sample-note sample-note-${clause.severity}`}>
        <RiskBadge severity={clause.severity} />
        <p>{clause.plain}</p>
        {clause.whatToDo && (
          <p>
            <strong>{t("home.whatToDo")}: </strong>
            {clause.whatToDo}
          </p>
        )}
      </div>
    </div>
  );
}

export default function SamplePage() {
  const { t, language } = useSettings();
  const [ref, visible] = useInView();
  const sample = samples[language];
  let marked = 0;
  return (
    <figure ref={ref} className={visible ? "sample is-visible" : "sample"} aria-labelledby="sample-title">
      <figcaption className="sample-label">{t("home.sampleLabel")}</figcaption>
      <div className="sample-paper">
        <h2 id="sample-title" className="sample-title">
          {sample.title}
        </h2>
        <p className="sample-summary">{sample.summary}</p>
        {sample.clauses.map((clause) => (
          <SampleClause key={clause.text} clause={clause} order={clause.severity === "none" ? 0 : marked++} />
        ))}
        <div className="sample-stamp" style={{ "--stamp-delay": `${400 + marked * STEP}ms` }}>
          <Stamp
            top={t("app.name")}
            middle={t("home.stampMiddle")}
            bottom={t("home.stampBottom")}
            tone="high"
            animate={visible}
            size={112}
          />
        </div>
      </div>
      <p className="sample-caption">{t("home.sampleNote")}</p>
    </figure>
  );
}
