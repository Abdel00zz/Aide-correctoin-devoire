import React from "react";
import { TitleKind } from "../../utils/exerciseTitle";
import { DocColors } from "../../config/presets";

interface ExerciseBadgeProps {
  kind: TitleKind;
  number: string;
  colors: DocColors;
  /** Variante verticale (bandeau de gauche du mode fusionné). */
  vertical?: boolean;
}

/**
 * Pastille typographique pour un exercice ou un problème.
 * - Horizontale : "EXERCICE | N" pour l'en-tête des tableaux séparés.
 * - Verticale : texte orienté bas→haut, propre et centré, pour le bandeau fusionné.
 */
export function ExerciseBadge({ kind, number, colors, vertical }: ExerciseBadgeProps) {
  if (kind === "none") return null;
  const label = kind === "probleme" ? "Problème" : "Exercice";
  const displayLabel = label.toUpperCase();
  const badgeVars = {
    "--badge-head": colors.head,
    "--badge-accent": colors.accent,
  } as React.CSSProperties;

  if (vertical) {
    return (
      <span
        className="print-badge inline-grid min-w-[2.8rem] overflow-hidden rounded-sm border border-white/25 shadow-[0_1px_1px_rgba(0,0,0,0.1)] select-none"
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
      className="print-badge inline-flex items-stretch rounded-sm overflow-hidden select-none align-middle shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
      aria-label={number ? `${label} ${number}` : label}
      style={badgeVars}
    >
      <span
        className="print-badge-label inline-flex items-center font-mono text-[8px] font-bold uppercase tracking-[0.1em] px-1.5 py-0.5 leading-none"
        style={{ color: "#fff", backgroundColor: colors.head }}
      >
        {displayLabel}
      </span>
      {number && (
        <span
          className="print-badge-number inline-flex items-center justify-center font-mono text-[10.5px] font-bold px-1.5 py-0.5 leading-none min-w-[1.35rem]"
          style={{ color: "#fff", backgroundColor: colors.accent }}
        >
          {number}
        </span>
      )}
    </span>
  );
}
