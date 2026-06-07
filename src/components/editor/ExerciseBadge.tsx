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

  if (vertical) {
    return (
      <span
        className="inline-flex items-center justify-center font-mono text-[10px] font-bold uppercase tracking-[0.18em] rounded-sm px-1 py-2 select-none whitespace-nowrap"
        style={{
          color: "#fff",
          backgroundColor: colors.head,
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
        }}
      >
        {label}{number && <span style={{ color: "#fff", opacity: 0.9 }}>&nbsp;·&nbsp;{number}</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-stretch rounded-sm overflow-hidden select-none align-middle shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
      <span
        className="inline-flex items-center font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] px-2 py-1 leading-none"
        style={{ color: "#fff", backgroundColor: colors.head }}
      >
        {label}
      </span>
      {number && (
        <span
          className="inline-flex items-center justify-center font-mono text-[12px] font-bold px-2 py-1 leading-none min-w-[1.6rem]"
          style={{ color: "#fff", backgroundColor: colors.accent }}
        >
          {number}
        </span>
      )}
    </span>
  );
}
