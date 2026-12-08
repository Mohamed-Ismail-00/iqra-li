// A labeled input with its hint and error linked by aria-describedby (design.md 6, P5-08).
import Icon from "./Icon";
import "./Field.css";

export default function Field({ id, label, hint, error, ...inputProps }) {
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
      <input
        className="field-input"
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {error && (
        <p className="field-error" id={errorId}>
          <Icon name="high" size={18} />
          {error}
        </p>
      )}
    </div>
  );
}
