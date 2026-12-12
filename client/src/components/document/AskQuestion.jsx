// P6-05 «اسأل عن ورقتك»: the answer comes from this paper only and names the clause it is based on.
// A clause with a card gets a button to it; any other clause is quoted under the answer.
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { askQuestion } from "../../api/documents";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import "../ui/Field.css";
import "./AskQuestion.css";

function Answer({ result, doc, hasCard, onShowClause }) {
  const { t } = useSettings();
  if (!result.found) return <p className="ask-answer">{t("ask.noAnswer")}</p>;

  const clause = doc.clauses.find((item) => item.key === result.clauseKey);
  const n = clause ? clause.order : "";
  return (
    <div className="ask-answer">
      <p lang={doc.language} dir="auto">
        {result.answer}
      </p>
      {clause && hasCard(clause.key) && (
        <Button variant="text" onClick={() => onShowClause(clause.key)}>
          {t("ask.showClause", { n })}
        </Button>
      )}
      {clause && !hasCard(clause.key) && (
        <blockquote className="ask-quote" lang={doc.language} dir="auto">
          {t("ask.basedOn", { n })} {t("clause.quote", { text: clause.text })}
        </blockquote>
      )}
    </div>
  );
}

export default function AskQuestion({ doc, hasCard, onShowClause }) {
  const { t, errorText } = useSettings();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState({ status: "idle", result: null, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    if (question.trim().length < 3) {
      return setState({ status: "error", result: null, error: t("ask.tooShort") });
    }
    setState({ status: "loading", result: null, error: null });
    try {
      const result = await askQuestion(doc._id, question.trim());
      setState({ status: "success", result, error: null });
    } catch (err) {
      setState({ status: "error", result: null, error: errorText(err.code) });
    }
  }

  return (
    <section className="ask" aria-labelledby="ask-title">
      <h2 id="ask-title">{t("ask.title")}</h2>
      <form className="ask-form" onSubmit={handleSubmit} noValidate>
        <label className="field-label" htmlFor="ask-question">
          {t("ask.label")}
        </label>
        <p className="field-hint" id="ask-hint">
          {t("ask.hint")}
        </p>
        <textarea
          id="ask-question"
          className="field-input ask-input"
          rows={3}
          maxLength={500}
          aria-describedby="ask-hint"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <Button type="submit" loading={state.status === "loading"}>
          {t("ask.submit")}
        </Button>
      </form>
      <div aria-live="polite">
        {state.status === "error" && (
          <p className="field-error" role="alert">
            <Icon name="high" size={18} />
            {state.error}
          </p>
        )}
        {state.status === "success" && (
          <Answer result={state.result} doc={doc} hasCard={hasCard} onShowClause={onShowClause} />
        )}
      </div>
    </section>
  );
}
