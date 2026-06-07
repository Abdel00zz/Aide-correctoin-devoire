import { COLOR_PRESETS, DEFAULT_COLORS, DEFAULT_SETTINGS, DocColors } from "../config/presets";
import { Settings } from "../types";
import { GridStyle } from "./gridStyles";

export const APPEARANCE_STORAGE_KEY = "aide_correcteur_devoirs_appearance_v2";
const STORAGE_VERSION = 4;

export interface AppearanceState {
  colors: DocColors;
  gridStyle: GridStyle;
  settings: Settings;
}

type StoredAppearance = {
  version?: number;
  colors?: Partial<DocColors>;
  gridStyle?: GridStyle;
  settings?: Partial<Settings> & {
    typography?: Partial<Settings["typography"]>;
    show?: Partial<Settings["show"]>;
    colWidths?: Partial<Settings["colWidths"]>;
    colLabels?: Partial<Settings["colLabels"]>;
  };
};

const GRID_STYLES: GridStyle[] = ["softtech", "training", "classic", "minimalist", "editorial", "boxed"];
const PRINT_MODES: Settings["printTextMode"][] = ["color", "bw"];
const ORIENTATIONS: Settings["orientation"][] = ["landscape", "portrait"];

export function defaultAppearanceState(): AppearanceState {
  return {
    colors: { ...DEFAULT_COLORS },
    gridStyle: "softtech",
    settings: cloneSettings(DEFAULT_SETTINGS),
  };
}

export function loadAppearanceState(): AppearanceState {
  const fallback = defaultAppearanceState();
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return fallback;
    const stored = JSON.parse(raw) as StoredAppearance;

    const gridStyle = GRID_STYLES.includes(stored.gridStyle as GridStyle) ? (stored.gridStyle as GridStyle) : fallback.gridStyle;

    return {
      colors: normalizeColors(stored.colors, stored.version, gridStyle, fallback.colors),
      gridStyle,
      settings: normalizeSettings(stored.settings, stored.version),
    };
  } catch (error) {
    console.warn("Preferences d'apparence ignorees", error);
    return fallback;
  }
}

export function saveAppearanceState(state: AppearanceState) {
  if (typeof window === "undefined") return;
  const payload = {
    version: STORAGE_VERSION,
    colors: state.colors,
    gridStyle: state.gridStyle,
    settings: state.settings,
  };
  window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(payload));
}

export function clearAppearanceState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
}

function normalizeSettings(stored?: StoredAppearance["settings"], version = 0): Settings {
  const base = cloneSettings(DEFAULT_SETTINGS);
  if (!stored || typeof stored !== "object") return base;

  const normalized = {
    ...base,
    ...stored,
    show: { ...base.show, ...(stored.show || {}) },
    colWidths: { ...base.colWidths, ...(stored.colWidths || {}) },
    colLabels: { ...base.colLabels, ...(stored.colLabels || {}) },
    typography: { ...base.typography, ...(stored.typography || {}) },
    orientation: ORIENTATIONS.includes(stored.orientation as Settings["orientation"]) ? (stored.orientation as Settings["orientation"]) : base.orientation,
    printTextMode: PRINT_MODES.includes(stored.printTextMode as Settings["printTextMode"]) ? (stored.printTextMode as Settings["printTextMode"]) : base.printTextMode,
  };

  if (version < 3) normalized.fuse = true;
  return normalized;
}

function normalizeColors(stored: StoredAppearance["colors"], version = 0, gridStyle: GridStyle, fallback: DocColors): DocColors {
  const next = { ...fallback, ...(stored || {}) };
  if (version >= 4 || gridStyle !== "softtech") return next;

  const previousSoft = {
    accent: "#3b82f6",
    head: "#334155",
    headBg: "#eff6ff",
    zebra: "#f8fafc",
  };
  const freshSoft = COLOR_PRESETS.softtech;

  return {
    ...next,
    accent: !stored?.accent || stored.accent === previousSoft.accent ? freshSoft.accent : next.accent,
    head: !stored?.head || stored.head === previousSoft.head ? freshSoft.head : next.head,
    headBg: !stored?.headBg || stored.headBg === previousSoft.headBg ? freshSoft.headBg : next.headBg,
    zebra: !stored?.zebra || stored.zebra === previousSoft.zebra ? freshSoft.zebra : next.zebra,
  };
}

function cloneSettings(settings: Settings): Settings {
  return {
    ...settings,
    show: { ...settings.show },
    cols: [...settings.cols],
    colWidths: { ...settings.colWidths },
    colLabels: { ...settings.colLabels },
    typography: { ...settings.typography },
  };
}
