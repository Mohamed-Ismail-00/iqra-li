// P6-16: risk types (the 12 codes in PLAN.en.md 5.6 and any the admin adds), with both names,
// a short description in each language and the severity a new clause of this type starts with.
import { useSettings } from "../../context/SettingsContext";
import ReferencePage from "./ReferencePage";

const FIELDS = [
  { name: "nameAr", max: 60 },
  { name: "nameEn", max: 60 },
  { name: "descriptionAr", kind: "textarea", max: 500 },
  { name: "descriptionEn", kind: "textarea", max: 500 },
  { name: "defaultSeverity", kind: "select", options: ["high", "medium", "info"], initial: "medium" },
];

export default function RiskCategories() {
  const { t } = useSettings();
  return (
    <ReferencePage
      path="/risk-categories"
      title={t("reference.risksTitle")}
      hint={t("reference.risksHint")}
      addTitle={t("reference.addRisk")}
      fields={FIELDS}
    />
  );
}
