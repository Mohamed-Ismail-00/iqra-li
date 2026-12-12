// A rubber stamp drawn in SVG (R-01): two rings, a ring of small marks, and up to three short lines.
// It carries no meaning of its own (the words next to it do), so screen readers skip it. With
// `animate` it lands like a real stamp (motion.css stamp-in); color comes from the `tone` class.
import "./Stamp.css";

const TICKS = Array.from({ length: 36 }, (_, index) => index * 10);

export default function Stamp({ top, middle, bottom, tone = "brand", animate = false, size = 132 }) {
  const className = `stamp stamp-${tone}${animate ? " stamp-animate" : ""}`;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="stamp-ring" />
      <circle cx="60" cy="60" r="49" className="stamp-ring stamp-ring-thin" />
      {TICKS.map((angle) => (
        <line key={angle} x1="60" y1="7" x2="60" y2="10.5" transform={`rotate(${angle} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="34" className="stamp-ring stamp-ring-thin" />
      {top && (
        <text x="60" y="38" className="stamp-small">
          {top}
        </text>
      )}
      <text x="60" y="66" className="stamp-big">
        {middle}
      </text>
      {bottom && (
        <text x="60" y="88" className="stamp-small">
          {bottom}
        </text>
      )}
    </svg>
  );
}
