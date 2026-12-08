// Severity as icon + word, never color alone (design.md 5 and 6). "uncertain" is grey, never red.
import { useSettings } from "../../context/SettingsContext";
import Icon from "../ui/Icon";
import "./RiskBadge.css";

export default function RiskBadge({ severity }) {
  const { t } = useSettings();
  return (
    <span className={`risk-badge risk-badge-${severity}`}>
      <Icon name={severity} size={16} />
      {t(`severity.${severity}`)}
    </span>
  );
}
