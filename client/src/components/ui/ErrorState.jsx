// What happened and how to fix it, with "Try again" (P5-10). Used for network failures, 5xx, and
// any load that failed. The message comes from errors.<code>.
import { useSettings } from "../../context/SettingsContext";
import Button from "./Button";
import Icon from "./Icon";
import "./ErrorState.css";

export default function ErrorState({ code, onRetry }) {
  const { t, errorText } = useSettings();
  return (
    <div className="error-state" role="alert">
      <p className="error-state-message">
        <Icon name="high" />
        {errorText(code)}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {t("states.retry")}
        </Button>
      )}
    </div>
  );
}
