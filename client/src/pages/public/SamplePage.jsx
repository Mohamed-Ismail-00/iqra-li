// P6-17: the home page's one bold thing (design.md 1.5): a real analyzed page from the seed
// (fake data, copied from server/seed-data/analyzed-documents.json), marked the way the
// document view marks a paper: a box in the severity color, then a margin note.
import { useSettings } from "../../context/SettingsContext";
import RiskBadge from "../../components/document/RiskBadge";
import samples from "../../data/sample-pages.json";
import "./SamplePage.css";

function SampleClause({ clause }) {
  const { t } = useSettings();
  if (clause.severity === "none") return <p className="sample-line">{clause.text}</p>;
  return (
    <div className="sample-clause">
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
  const sample = samples[language];
  return (
    <figure className="sample" aria-labelledby="sample-title">
      <figcaption className="sample-label">{t("home.sampleLabel")}</figcaption>
      <div className="sample-paper">
        <h2 id="sample-title" className="sample-title">
          {sample.title}
        </h2>
        <p className="sample-summary">{sample.summary}</p>
        {sample.clauses.map((clause) => (
          <SampleClause key={clause.text} clause={clause} />
        ))}
      </div>
      <p className="sample-caption">{t("home.sampleNote")}</p>
    </figure>
  );
}
