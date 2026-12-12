// P6-16: paper types (rental, employment, ...) with Arabic and English names and notes for the analysis.
import { useSettings } from "../../context/SettingsContext";
import ReferencePage from "./ReferencePage";

const FIELDS = [
  { name: "nameAr", max: 60 },
  { name: "nameEn", max: 60 },
  { name: "promptHints", kind: "textarea", max: 2000, hint: "reference.promptHintsHint" },
];

export default function DocumentTypes() {
  const { t } = useSettings();
  return (
    <ReferencePage
      path="/document-types"
      title={t("reference.typesTitle")}
      hint={t("reference.typesHint")}
      addTitle={t("reference.addType")}
      fields={FIELDS}
    />
  );
}
