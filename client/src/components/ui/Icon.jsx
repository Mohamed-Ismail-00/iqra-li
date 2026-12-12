// Hand-drawn icon set (design.md 7): 1.75 px stroke, currentColor, hidden from screen readers
// because the word next to an icon carries its meaning.
import "./Icon.css";

const paths = {
  // Severity shapes differ in outline, so they read in grayscale too.
  high: (
    <>
      <path d="M10 2.8 18 17H2z" />
      <path d="M10 8v4M10 14.6v.1" />
    </>
  ),
  medium: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 6v5M10 13.6v.1" />
    </>
  ),
  info: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9v5M10 6.4v.1" />
    </>
  ),
  uncertain: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M7.8 7.8a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.5v.4M10 14.2v.1" />
    </>
  ),
  // "next" points to the reading direction's end; it flips in RTL (Icon.css).
  next: <path d="m7.5 4 6 6-6 6" />,
  previous: <path d="m12.5 4-6 6 6 6" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  camera: (
    <>
      <path d="M2.5 6.5h3l1.5-2h6l1.5 2h3v9h-15z" />
      <circle cx="10" cy="11" r="3" />
    </>
  ),
  upload: <path d="M10 13V3.5M6 7.5l4-4 4 4M3.5 13v3.5h13V13" />,
  listen: (
    <>
      <path d="M3 8h3l4-3.5v11L6 12H3z" />
      <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10" />
    </>
  ),
  stop: <path d="M5.5 5.5h9v9h-9z" />,
  calendar: (
    <>
      <path d="M3 4.5h14v12H3zM3 8h14M7 2.5v4M13 2.5v4" />
    </>
  ),
};

const flips = ["next", "previous"];

export default function Icon({ name, size = 20 }) {
  const className = flips.includes(name) ? "icon icon-flip" : "icon";
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
