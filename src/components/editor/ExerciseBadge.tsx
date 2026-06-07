import React from "react";
import { TitleKind } from "../../utils/exerciseTitle";
import { DocColors } from "../../config/presets";

interface ExerciseBadgeProps {
  kind: TitleKind;
  number: string;
  colors: DocColors;
  /** Variante compacte (mode fusionné, bandeau vertical). */
  compact?: boolean;
}

/**
 * Pastille typographique élégante pour un exercice ou un problème.
 * Affiche "EXERCICE · N" ou "PROBLÈME · N" avec un numéro mis en valeur.
 */
export function ExerciseBadge({ kind, number, colors, compact }: ExerciseBadgeProps) {
  if (kind === "none") return null;

  const label = kind === "probleme" ? "Problème" : "Exercice";
  const short = kind === "probleme" ? "PB" : "EX";

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm select-none whitespace-nowrap"
        style={{ color: "#fff", backgroundColor: colors.head }}
      >
        {short}{number && <span>·{number}</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-stretch rounded-sm overflow-hidden select-none shadow-[0_1px_2px_rgba(0,0,0,0.08)] align-middle">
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
