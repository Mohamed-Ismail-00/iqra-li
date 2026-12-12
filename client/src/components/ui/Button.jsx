// Primary (ink), secondary (outlined) and text (underlined) buttons (design.md 6).
import Spinner from "./Spinner";
import "./Button.css";

export default function Button({
  variant = "primary",
  loading = false,
  disabled,
  type = "button",
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`button button-${variant}`}
      aria-busy={loading ? "true" : undefined}
      disabled={loading || disabled}
      {...rest}
    >
      {children}
      {loading && <Spinner />}
    </button>
  );
}
