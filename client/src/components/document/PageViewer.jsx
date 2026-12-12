// P6-02: the page image with a box over each marked clause (design.md 4.1 and 5). Boxes are
// buttons named by severity word, clause number and first words; arrow keys move between them.
// A page read without line boxes (PDF text or Gemini) shows its text instead.
import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { pageImageUrl } from "../../api/documents";
import { clauseBox, clauseMark, firstWords } from "../../utils/clauses";
import Pagination from "../ui/Pagination";
import Icon from "../ui/Icon";
import "./PageViewer.css";

function moveFocus(event) {
  const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  if (!keys[event.key]) return;
  event.preventDefault();
  const boxes = Array.from(event.currentTarget.querySelectorAll(".page-viewer-box"));
  const index = boxes.indexOf(document.activeElement);
  const next = boxes[(index + keys[event.key] + boxes.length) % boxes.length];
  if (next) next.focus();
}

function PageBox({ clause, box, selected, onSelect }) {
  const { t } = useSettings();
  const mark = clauseMark(clause);
  const label = `${t(`severity.${mark}`)}، ${t("document.clause", { n: clause.order })}: ${firstWords(clause.text)}`;
  return (
    <button
      id={`box-${clause.key}`}
      type="button"
      className={`page-viewer-box page-viewer-box-${mark}${selected ? " page-viewer-box-selected" : ""}`}
      // Physical left/top: the page image is never mirrored, in Arabic or English.
      style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
      aria-label={label}
      aria-pressed={selected}
      onClick={() => onSelect(clause)}
    >
      <span className="page-viewer-tab">
        <Icon name={mark} size={14} />
      </span>
    </button>
  );
}

function PageText({ page }) {
  const { t } = useSettings();
  return (
    <div className="page-viewer-text">
      <p className="page-viewer-note">{t("document.geminiPage")}</p>
      <div dir="auto">
        {page.lines.map((line, index) => (
          <p key={index}>{line.text}</p>
        ))}
      </div>
    </div>
  );
}

export default function PageViewer({ doc, pageNumber, onPageChange, clauses, selectedKey, onSelect }) {
  const { t } = useSettings();
  const [failed, setFailed] = useState({});
  const page = doc.pages.find((one) => one.number === pageNumber);
  const total = doc.pages.length;
  const marked = clauses
    .filter((clause) => clause.page === pageNumber)
    .map((clause) => ({ clause, box: clauseBox(page, clause) }))
    .filter((item) => item.box);
  const hasBoxes = page && page.lines.some((line) => line.box);

  let body;
  if (!page) body = null;
  else if (!hasBoxes) body = <PageText page={page} />;
  else if (failed[pageNumber]) body = <p className="page-viewer-note">{t("document.pageError")}</p>;
  else {
    body = (
      <div
        className="page-viewer-frame"
        style={{ aspectRatio: `${page.width} / ${page.height}` }}
        onKeyDown={moveFocus}
      >
        <img
          className="page-viewer-image"
          src={pageImageUrl(doc._id, pageNumber)}
          alt={t("document.pageAlt", { page: pageNumber, total })}
          onError={() => setFailed({ ...failed, [pageNumber]: true })}
        />
        {marked.map(({ clause, box }) => (
          <PageBox
            key={clause.key}
            clause={clause}
            box={box}
            selected={clause.key === selectedKey}
            onSelect={onSelect}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="page-viewer">
      {body}
      {total > 1 && <Pagination page={pageNumber} limit={1} total={total} onChange={onPageChange} />}
    </div>
  );
}
