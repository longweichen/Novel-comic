import type { CatalogMode } from "../api/types";
import { useTranslation } from "../i18n";

interface SegmentSwitchProps {
  value: CatalogMode;
  onChange: (mode: CatalogMode) => void;
}

export function SegmentSwitch({ value, onChange }: SegmentSwitchProps) {
  const { t } = useTranslation();
  return (
    <div className="segment-switch" role="tablist" aria-label="内容分区">
      <button
        type="button"
        role="tab"
        aria-selected={value === "novels"}
        className={value === "novels" ? "active" : ""}
        onClick={() => onChange("novels")}
      >
        {t("novels_tab")}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "comics"}
        className={value === "comics" ? "active" : ""}
        onClick={() => onChange("comics")}
      >
        {t("comics_tab")}
      </button>
    </div>
  );
}
