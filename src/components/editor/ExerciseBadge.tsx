import React from "react";
import { TitleKind } from "../../utils/exerciseTitle";
import { DocColors } from "../../config/presets";

interface ExerciseBadgeProps {
  kind: TitleKind;
  number: string;
  colors: DocColors;
  vertical?: boolean;
}

export function ExerciseBadge({ kind, number, colors, vertical }: ExerciseBadgeProps) {
  if (kind === "none") return null;

  const label = kind === "probleme" ? "Probleme" : "Exercice";
  const displayLabel = label.toUpperCase();
  const badgeVars = {
    "--badge-head": colors.head,
    "--badge-accent": colors.accent,
  } as React.CSSProperties;

  if (vertical) {
    return (
      <span
        className="print-badge print-badge-vertical inline-grid min-w-[2.8rem] overflow-hidden rounded-sm border border-white/25 shadow-[0_1px_1px_rgba(0,0,0,0.1)] select-none"
        aria-label={number ? `${label} ${number}` : label}
        style={{
          ...badgeVars,
          backgroundColor: colors.head,
        }}
      >
        <span
          className="print-badge-label px-1 py-0.5 font-mono text-[7.2px] font-bold uppercase leading-none text-center"
          style={{ color: "#fff" }}
        >
          {displayLabel}
        </span>
        {number && (
          <span
            className="print-badge-number px-1 py-1 font-mono text-[13.5px] font-bold leading-none text-center"
            style={{ color: "#fff", backgroundColor: colors.accent }}
          >
            {number}
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className="print-badge print-badge-horizontal inline-flex items-center rounded-sm overflow-hidden select-none align-middle shadow-[0_6px_14px_rgba(59,130,246,0.24)]"
      aria-label={number ? `${label} ${number}` : label}
      style={{
        ...badgeVars,
        color: "#fff",
        backgroundColor: colors.accent,
      }}
    >
      <span
        className="print-badge-label inline-flex items-center font-mono text-[10.5px] font-bold uppercase tracking-[0.02em] px-3 py-2 leading-none"
        style={{ color: "#fff", backgroundColor: colors.accent }}
      >
        {displayLabel}{number ? ` ${number}` : ""}
      </span>
    </span>
  );
}
