// Loading placeholder in the shape of the real rows (design.md 6: no spinners for whole pages).
import "./Skeleton.css";

export default function Skeleton({ rows = 3, label }) {
  return (
    <div className="skeleton" role="status" aria-busy="true">
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true" />
      ))}
    </div>
  );
}
