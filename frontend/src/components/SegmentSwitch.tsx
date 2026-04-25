import type { CatalogMode } from "../api/types";

interface SegmentSwitchProps {
  value: CatalogMode;
  onChange: (mode: CatalogMode) => void;
}

export function SegmentSwitch({ value, onChange }: SegmentSwitchProps) {
  return (
    <div className="segment-switch" role="tablist" aria-label="内容分区">
      <button
        type="button"
        role="tab"
        aria-selected={value === "novels"}
        className={value === "novels" ? "active" : ""}
        onClick={() => onChange("novels")}
      >
        小说
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "comics"}
        className={value === "comics" ? "active" : ""}
        onClick={() => onChange("comics")}
      >
        漫画
      </button>
    </div>
  );
}
