// P6-03: one clause with the margin mark (design.md 5 and 6). Closed it shows the badge, clause
// number, risks and the plain meaning; open it adds the original text, why it matters, what to do,
// and "Show me on the page". An uncertain clause is grey and says why.
import { useSettings } from "../../context/SettingsContext";
import { clauseMark } from "../../utils/clauses";
import RiskBadge from "./RiskBadge";
import ListenButton from "./ListenButton";
import Button from "../ui/Button";
import "./ClauseCard.css";

function Block({ title, text, language }) {
  if (!text) return null;
  return (
    <div className="clause-card-block">
      <h4>{title}</h4>
      <p lang={language} dir="auto">
        {text}
      </p>
    </div>
  );
}

export default function ClauseCard({ clause, language, open, onToggle, onShowOnPage, canShowOnPage }) {
  const { t, language: uiLanguage } = useSettings();
  const mark = clauseMark(clause);
  const bodyId = `card-body-${clause.key}`;
  const number = t("document.clause", { n: clause.order });
  const categories = clause.categories.map((category) =>
    uiLanguage === "ar" ? category.nameAr : category.nameEn,
  );
  // Spoken as one phrase with pauses; the visible parts sit side by side without punctuation.
  const label = [t(`severity.${mark}`), number, ...categories].join("، ");

  return (
    <article id={`card-${clause.key}`} className={`clause-card clause-card-${mark}`} tabIndex={-1}>
      <h3 className="clause-card-heading">
        <button
          type="button"
          className="clause-card-toggle"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={label}
          onClick={() => onToggle(clause)}
        >
          <RiskBadge severity={mark} />
          <span className="clause-card-number">{number}</span>
          {categories.length > 0 && <span className="clause-card-categories">{categories.join("، ")}</span>}
        </button>
      </h3>

      {!open && clause.plain && (
        <p className="clause-card-preview" lang={language} dir="auto">
          {clause.plain}
        </p>
      )}

      <div id={bodyId} className="clause-card-body" hidden={!open}>
        <div className="clause-card-block">
          <h4>{t("clause.original")}</h4>
          <blockquote className="clause-card-original" dir="auto">
            {t("clause.quote", { text: clause.text })}
          </blockquote>
        </div>
        <Block title={t("clause.plain")} text={clause.plain} language={language} />
        <Block title={t("clause.whyRisky")} text={clause.whyRisky} language={language} />
        <Block title={t("clause.whatToDo")} text={clause.whatToDo} language={language} />
        {clause.uncertain && <p className="clause-card-uncertain">{t("document.uncertainWhy")}</p>}
        {open && (
          <ListenButton
            text={[clause.plain, clause.whyRisky, clause.whatToDo].filter(Boolean).join(". ")}
            language={language}
          />
        )}
        {canShowOnPage && (
          <Button variant="text" onClick={() => onShowOnPage(clause)}>
            {t("clause.showOnPage")}
          </Button>
        )}
      </div>
    </article>
  );
}
