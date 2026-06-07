import type React from "react";
import { ColKey } from "../types";
import { DocColors } from "../config/presets";

export type GridStyle = "classic" | "minimalist" | "editorial" | "boxed" | "training" | "softtech";

const isOpen = (s: GridStyle) => s === "minimalist" || s === "editorial";

/** Classe du <table> selon le style de grille choisi. */
export function getTableClass(gridStyle: GridStyle): string {
  switch (gridStyle) {
    case "minimalist":
      return "w-full border-collapse border-b-2 border-ibm-gray-90 text-left transition-all";
    case "editorial":
      return "w-full border-collapse text-left border-t-2 border-b-2 border-ibm-gray-90 transition-all";
    case "boxed":
      return "w-full border-collapse text-left border border-ibm-gray-20/50 rounded-sm overflow-hidden shadow-[0_2px_8px_rgba(22,22,22,0.03)] bg-white transition-all";
    case "training":
      return "w-full border-collapse text-left border border-ibm-gray-20 shadow-[0_4px_16px_rgba(22,22,22,0.04)] rounded-sm overflow-hidden bg-white transition-all";
    case "softtech":
      return "softtech-table w-full border-separate border-spacing-0 text-left overflow-hidden bg-white transition-all";
    case "classic":
    default:
      return "w-full border-collapse border border-ibm-gray-20/80 text-left bg-white transition-all shadow-[0_1px_3px_rgba(22,22,22,0.015)]";
  }
}

export function getHeaderTrStyle(gridStyle: GridStyle, colors: DocColors): React.CSSProperties {
  switch (gridStyle) {
    case "minimalist":
      return { borderBottom: `2.5px solid ${colors.head}`, backgroundColor: "transparent" };
    case "editorial":
      return { borderBottom: `3.5px double ${colors.head}`, backgroundColor: "transparent" };
    case "boxed":
      return { backgroundColor: `${colors.headBg}d0`, borderBottom: `1.5px solid ${colors.head}15` };
    case "training":
      return {
        backgroundColor: colors.headBg || "#f4f4f4",
        borderBottom: `2.5px solid ${colors.head}`,
      };
    case "softtech":
      return {
        backgroundColor: "#f6efe3",
        borderBottom: "1px solid #e9dfd2",
      };
    case "classic":
    default:
      return { backgroundColor: colors.headBg, borderBottom: `1.5px solid ${colors.head}20` };
  }
}

export function getThClass(gridStyle: GridStyle, isLast: boolean): string {
  const base = "p-3 font-mono text-[10px] uppercase tracking-wider font-bold select-none";
  switch (gridStyle) {
    case "minimalist":
    case "editorial":
      return `${base} border-b-2 border-ibm-gray-90 pb-2.5`;
    case "boxed":
      return `${base} ${!isLast ? "border-r border-ibm-gray-20/20" : ""}`;
    case "training":
      return `${base} py-2.5 border-b border-ibm-gray-20 ${!isLast ? "border-r border-ibm-gray-20/55" : ""} bg-ibm-gray-10/40`;
    case "softtech":
      return `${base} softtech-th py-3 text-slate-600 bg-[#f6efe3] ${!isLast ? "border-r border-[#e9dfd2]" : ""} border-b border-[#e9dfd2]`;
    case "classic":
    default:
      return `${base} border-b border-ibm-gray-20 ${!isLast ? "border-r border-ibm-gray-20/60" : ""}`;
  }
}

export function getTdClass(gridStyle: GridStyle, c: ColKey, isLast: boolean): string {
  const baseAlignment =
    c === "q" ? "font-mono font-bold leading-tight text-center text-ibm-gray-100" :
    c === "b" ? "font-mono font-bold text-center whitespace-nowrap" :
    c === "tech" ? "leading-relaxed text-ibm-gray-90" :
    c === "ans" ? "leading-relaxed text-ibm-gray-100 font-sans" : "";
  const base = `${c === "q" || c === "b" ? "align-middle" : "align-top"} ${baseAlignment}`;

  switch (gridStyle) {
    case "minimalist":
      return `${base} border-b border-ibm-gray-90/10 py-3`;
    case "editorial":
      return `${base} border-b border-dotted border-ibm-gray-90/25 py-3`;
    case "boxed":
      return `${base} ${!isLast ? "border-r border-ibm-gray-20/15" : ""} border-b border-ibm-gray-90/10 py-3`;
    case "training":
      return `${base} border-b border-ibm-gray-20/45 ${!isLast ? "border-r border-ibm-gray-20/55" : ""} py-3`;
    case "softtech":
      return `${base} softtech-td border-b border-[#e9dfd2] ${!isLast ? "border-r border-[#e9dfd2]" : ""} py-5`;
    case "classic":
    default:
      return `${base} border-b border-ibm-gray-20/60 ${!isLast ? "border-r border-ibm-gray-20/40" : ""} py-3`;
  }
}

/** Bordure verticale interne (cellule "titre" du mode fusionné). */
export function vBorder(gridStyle: GridStyle, soft = false): string {
  if (isOpen(gridStyle)) return soft ? "border-r border-ibm-gray-20/30" : "border-r border-ibm-gray-20/20";
  return "border-r border-ibm-gray-20";
}
