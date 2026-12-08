// One sentence and at most one action (copy-guide.md 8).
import "./EmptyState.css";

export default function EmptyState({ message, children }) {
  return (
    <div className="empty-state">
      <p>{message}</p>
      {children}
    </div>
  );
}
