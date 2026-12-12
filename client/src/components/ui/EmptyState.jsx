// One sentence and at most one action (copy-guide.md 8), over a small drawing of an empty paper
// tray (R-07). The drawing is decoration only; the sentence says what to do.
import "./EmptyState.css";

export default function EmptyState({ message, children }) {
  return (
    <div className="empty-state">
      <svg className="empty-state-art" viewBox="0 0 120 80" aria-hidden="true">
        <path d="M14 52h92l-8 20H22z" className="empty-state-tray" />
        <path d="M34 50V14h40l12 12v24" />
        <path d="M74 14v12h12" />
        <path d="M42 26h22M42 34h34M42 42h26" className="empty-state-lines" />
        <circle cx="92" cy="20" r="10" className="empty-state-seal" />
        <circle cx="92" cy="20" r="6.5" className="empty-state-seal empty-state-seal-thin" />
      </svg>
      <p>{message}</p>
      {children}
    </div>
  );
}
