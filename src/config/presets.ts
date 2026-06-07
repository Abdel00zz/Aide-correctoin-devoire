import { ColKey, Settings } from "../types";

/** Palettes de couleurs prédéfinies pour la grille de correction. */
export const COLOR_PRESETS = {
  softtech:   { accent: "#3b82f6", head: "#334155", headBg: "#fff7e8", zebra: "#fbf6ec" },
  terracotta: { accent: "#7a2b1d", head: "#23303a", headBg: "#eaeae3", zebra: "#f3efe7" },
  encre:      { accent: "#1f3a5f", head: "#1c2a38", headBg: "#e6eaef", zebra: "#eef1f5" },
  foret:      { accent: "#2f6b40", head: "#22372a", headBg: "#e6ece4", zebra: "#eef3ea" },
  prune:      { accent: "#6b2150", head: "#2e2030", headBg: "#ece4ea", zebra: "#f4eef2" },
  sobre:      { accent: "#161616", head: "#161616", headBg: "#f4f4f4", zebra: "#f4f4f4" },
} as const;

export type PresetName = keyof typeof COLOR_PRESETS;

export const DEFAULT_COLORS = {
  accent: "#3b82f6",
  head: "#334155",
  headBg: "#fff7e8",
  zebra: "#fbf6ec",
  zebraOn: true,
};

export type DocColors = typeof DEFAULT_COLORS;

export type DensityName = "confort" | "compact" | "dense" | "ultra";

/** Profils typographiques : chaque densité pilote les tailles et espacements. */
export const DENSITY_MAP: Record<DensityName, {
  docFs: number; baremeFs: number; rowPad: number; exoGap: number;
  pageMargin: number; introPad: number; compact: boolean;
}> = {
  confort: { docFs: 13,   baremeFs: 13, rowPad: 8, exoGap: 18, pageMargin: 8, introPad: 8, compact: false },
  compact: { docFs: 11.5, baremeFs: 12, rowPad: 5, exoGap: 10, pageMargin: 6, introPad: 5, compact: true },
  dense:   { docFs: 10.5, baremeFs: 11, rowPad: 3, exoGap: 6,  pageMargin: 5, introPad: 4, compact: true },
  ultra:   { docFs: 9.5,  baremeFs: 10, rowPad: 2, exoGap: 4,  pageMargin: 5,  introPad: 4, compact: true },
};

/** Libellés des colonnes du tableau. */
export const COL_META: Record<ColKey, string> = {
  q: "Q.",
  b: "Barème",
  tech: "Technique & calcul",
  ans: "Réponse / résultat",
};

/** Poids relatifs de largeur des colonnes (répartis en % parmi les colonnes visibles). */
export const DEFAULT_COL_WIDTHS: Record<ColKey, number> = { q: 10, b: 9, tech: 49, ans: 32 };

export const DEFAULT_SETTINGS: Settings = {
  show: { q: true, b: true, tech: true, ans: true },
  cols: ["q", "b", "tech", "ans"],
  colWidths: { ...DEFAULT_COL_WIDTHS },
  colLabels: { ...COL_META },
  fuse: true,
  editMode: false,
  typography: { density: "confort", ...DENSITY_MAP.confort },
  orientation: "landscape",
  printTextMode: "color",
};

export const STORAGE_KEY = "aide_correcteur_devoirs";

export const DISCIPLINES = ["Mathématiques", "Sciences", "Physique", "Informatique", "Divers"] as const;
