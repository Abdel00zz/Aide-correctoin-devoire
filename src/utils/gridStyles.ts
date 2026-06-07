import type React from "react";
import { ColKey } from "../types";
import { DocColors } from "../config/presets";

export type GridStyle = "classic" | "minimalist" | "editorial" | "boxed";

const isOpen = (s: GridStyle) => s === "minimalist" || s === "editorial";

/** Classe du <table> selon le style de grille choisi. */
export function getTableClass(gridStyle: GridStyle): string {
  switch (gridStyle) {
    case "minimalist":
      return "w-full border-collapse border-b border-ibm-gray-20 text-left";
    case "editorial":
      return "w-full border-collapse text-left border-t-2 border-b-2 border-ibm-gray-90";
    case "boxed":
      return "w-full border-collapse text-left border border-ibm-gray-20/60 rounded-sm overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]";
    case "classic":
    default:
      return "w-full border-collapse border border-ibm-gray-20 text-left";
  }
}

export function getHeaderTrStyle(gridStyle: GridStyle, colors: DocColors): React.CSSProperties {
  switch (gridStyle) {
    case "minimalist":
      return { borderBottom: `2.5px solid ${colors.head}`, backgroundColor: "transparent" };
    case "editorial":
      return { borderBottom: `2.5px double ${colors.head}`, backgroundColor: "transparent" };
    case "boxed":
      return { backgroundColor: colors.headBg, borderBottom: `1px solid ${colors.head}20` };
    case "classic":
    default:
      return { backgroundColor: colors.headBg };
  }
}

export function getThClass(gridStyle: GridStyle, isLast: boolean): string {
  const base = "p-2.5 font-mono text-[10px] uppercase tracking-wider font-semibold";
  switch (gridStyle) {
    case "minimalist":
    case "editorial":
      return `${base} border-b border-ibm-gray-20 pb-2`;
    case "boxed":
      return `${base} ${!isLast ? "border-r border-ibm-gray-20/20" : ""}`;
    case "classic":
    default:
      return `${base} border-b border-ibm-gray-20 ${!isLast ? "border-r border-ibm-gray-20" : ""}`;
  }
}

export function getTdClass(gridStyle: GridStyle, c: ColKey, isLast: boolean): string {
  const baseAlignment =
    c === "q" ? "font-mono font-medium w-16" :
    c === "b" ? "font-mono font-medium text-center w-14" : "";
  const base = `align-top ${baseAlignment}`;

  switch (gridStyle) {
    case "minimalist":
      return `${base} border-b border-ibm-gray-20/40`;
    case "editorial":
      return `${base} border-b border-dotted border-ibm-gray-20`;
    case "boxed":
      return `${base} ${!isLast ? "border-r border-ibm-gray-20/20" : ""} border-b border-ibm-gray-100/10`;
    case "classic":
    default:
      return `${base} border-b border-ibm-gray-20 ${!isLast ? "border-r border-ibm-gray-20" : ""}`;
  }
}

/** Bordure verticale interne (cellule "titre" du mode fusionné). */
export function vBorder(gridStyle: GridStyle, soft = false): string {
  if (isOpen(gridStyle)) return soft ? "border-r border-ibm-gray-20/30" : "border-r border-ibm-gray-20/20";
  return "border-r border-ibm-gray-20";
}
