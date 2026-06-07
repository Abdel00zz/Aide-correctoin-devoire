import { DEFAULT_COLORS, DEFAULT_SETTINGS, DocColors } from "../config/presets";
import { Settings } from "../types";
import { GridStyle } from "./gridStyles";

export const APPEARANCE_STORAGE_KEY = "aide_correcteur_devoirs_appearance_v2";
const STORAGE_VERSION = 2;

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
  };
};

const GRID_STYLES: GridStyle[] = ["training", "classic", "minimalist", "editorial", "boxed"];
const PRINT_MODES: Settings["printTextMode"][] = ["color", "bw"];
const ORIENTATIONS: Settings["orientation"][] = ["landscape", "portrait"];

export function defaultAppearanceState(): AppearanceState {
  return {
    colors: { ...DEFAULT_COLORS },
    gridStyle: "training",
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

    return {
      colors: { ...fallback.colors, ...(stored.colors || {}) },
      gridStyle: GRID_STYLES.includes(stored.gridStyle as GridStyle) ? (stored.gridStyle as GridStyle) : fallback.gridStyle,
      settings: normalizeSettings(stored.settings),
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

function normalizeSettings(stored?: StoredAppearance["settings"]): Settings {
  const base = cloneSettings(DEFAULT_SETTINGS);
  if (!stored || typeof stored !== "object") return base;

  return {
    ...base,
    ...stored,
    show: { ...base.show, ...(stored.show || {}) },
    colWidths: { ...base.colWidths, ...(stored.colWidths || {}) },
    typography: { ...base.typography, ...(stored.typography || {}) },
    orientation: ORIENTATIONS.includes(stored.orientation as Settings["orientation"]) ? (stored.orientation as Settings["orientation"]) : base.orientation,
    printTextMode: PRINT_MODES.includes(stored.printTextMode as Settings["printTextMode"]) ? (stored.printTextMode as Settings["printTextMode"]) : base.printTextMode,
  };
}

function cloneSettings(settings: Settings): Settings {
  return {
    ...settings,
    show: { ...settings.show },
    cols: [...settings.cols],
    colWidths: { ...settings.colWidths },
    typography: { ...settings.typography },
  };
}
