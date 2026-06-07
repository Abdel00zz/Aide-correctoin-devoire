import React, { useEffect, useMemo, useRef, useState } from "react";
import { initialData } from "./data";
import { ExamData, Settings, ColKey, Exercise, Question } from "./types";
import { GuideModal } from "./components/GuideModal";
import { DashboardView } from "./components/DashboardView";
import { ImportModal } from "./components/ImportModal";
import { EditorHeader } from "./components/editor/EditorHeader";
import { SettingsSidebar } from "./components/editor/SettingsSidebar";
import { DocumentSheet } from "./components/editor/DocumentSheet";
import {
  DEFAULT_SETTINGS, DEFAULT_COLORS, DocColors, COLOR_PRESETS, PresetName,
  DENSITY_MAP, DensityName, DEFAULT_COL_WIDTHS, COL_META,
} from "./config/presets";
import { GridStyle } from "./utils/gridStyles";
import { stripUnsupportedSections, useDevoirs } from "./hooks/useDevoirs";
import { useAutoFit } from "./hooks/useAutoFit";
import { APPEARANCE_STORAGE_KEY, defaultAppearanceState, loadAppearanceState, saveAppearanceState } from "./utils/appearanceStorage";

export default function App() {
  const { devoirs, saveDevoirs } = useDevoirs();
  const [selectedDevoirId, setSelectedDevoirId] = useState<string | null>(null);
  const [data, setData] = useState<ExamData>(initialData);
  const [jsonText, setJsonText] = useState(JSON.stringify(initialData, null, 2));
  const [jsonError, setJsonError] = useState("");
  const [appearanceSeed] = useState(loadAppearanceState);

  const [gridStyle, setGridStyle] = useState<GridStyle>(appearanceSeed.gridStyle);
  const [colors, setColors] = useState<DocColors>(appearanceSeed.colors);
  const [settings, setSettings] = useState<Settings>(appearanceSeed.settings);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"json" | "appearance">("json");
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const { fitScale, isFitted, scaleStatus, autoFit, resetFit } = useAutoFit(settings, setSettings);
  const parseDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appearanceSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (parseDebounceRef.current) clearTimeout(parseDebounceRef.current);
    if (appearanceSaveRef.current) clearTimeout(appearanceSaveRef.current);
  }, []);

  useEffect(() => {
    if (appearanceSaveRef.current) clearTimeout(appearanceSaveRef.current);
    appearanceSaveRef.current = setTimeout(() => {
      saveAppearanceState({ colors, gridStyle, settings });
    }, 180);
  }, [colors, gridStyle, settings]);

  useEffect(() => {
    const syncAppearance = (event: StorageEvent) => {
      if (event.key !== APPEARANCE_STORAGE_KEY) return;
      const next = event.newValue ? loadAppearanceState() : defaultAppearanceState();
      setColors(next.colors);
      setGridStyle(next.gridStyle);
      setSettings(next.settings);
      resetFit();
    };
    window.addEventListener("storage", syncAppearance);
    return () => window.removeEventListener("storage", syncAppearance);
  }, [resetFit]);

  // --- Style presets ---
  const applyPreset = (name: PresetName) => {
    setColors({ ...COLOR_PRESETS[name], zebraOn: true });
    if (name === "softtech") setGridStyle("softtech");
  };

  const applyDensity = (name: DensityName) => {
    setSettings((p) => ({ ...p, typography: { ...p.typography, density: name, ...DENSITY_MAP[name] } }));
    resetFit();
  };

  const resetAllStyles = () => {
    setGridStyle("softtech");
    setColors(DEFAULT_COLORS);
    setSettings((p) => ({ ...p, fuse: true, printTextMode: "color", colWidths: { ...DEFAULT_COL_WIDTHS }, colLabels: { ...COL_META }, typography: { density: "confort", ...DENSITY_MAP.confort } }));
    resetFit();
  };

  // --- Persist edits back to the selected devoir ---
  const persist = (next: ExamData) => {
    if (!selectedDevoirId) return;
    const clean = stripUnsupportedSections(next);
    saveDevoirs(devoirs.map((d) => (d.id === selectedDevoirId ? { ...d, data: clean, name: clean.examen || d.name } : d)));
  };

  const parseJson = (text: string) => {
    setJsonText(text);
    if (parseDebounceRef.current) clearTimeout(parseDebounceRef.current);
    parseDebounceRef.current = setTimeout(() => {
      try {
        const parsed = stripUnsupportedSections(JSON.parse(text));
        if (!parsed.exercices) throw new Error("Clé 'exercices' manquante");
        setData(parsed);
        setJsonText(JSON.stringify(parsed, null, 2));
        setJsonError("");
        persist(parsed);
      } catch (e: any) {
        setJsonError("En cours de saisie... " + e.message);
      }
    }, 400);
  };

  const syncJsonFromState = (next: ExamData) => {
    const clean = stripUnsupportedSections(next);
    setData(clean);
    setJsonText(JSON.stringify(clean, null, 2));
    setJsonError("");
    persist(clean);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonText], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${data.examen ? data.examen.replace(/[^\w]+/g, "_").slice(0, 40) : "grille"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleOpenDevoir = (id: string) => {
    const dev = devoirs.find((d) => d.id === id);
    if (!dev) return;
    setSelectedDevoirId(id);
    const clean = stripUnsupportedSections(dev.data);
    setData(clean);
    setJsonText(JSON.stringify(clean, null, 2));
    setJsonError("");
    resetFit();
  };

  // --- Derived values ---
  const totalPoints = useMemo(
    () => data.exercices?.reduce((acc, ex) => acc + (isNaN(parseFloat(String(ex.points))) ? 0 : parseFloat(String(ex.points))), 0) || 0,
    [data.exercices],
  );
  const visibleCols = useMemo<ColKey[]>(() => settings.cols.filter((c) => settings.show[c]), [settings.cols, settings.show]);

  // --- Mutators ---
  const updateMeta = (key: keyof ExamData, value: string) => syncJsonFromState({ ...data, [key]: value });
  const updateExo = (i: number, key: keyof Exercise, value: any) => {
    const ex = [...data.exercices];
    ex[i] = { ...ex[i], [key]: value };
    syncJsonFromState({ ...data, exercices: ex });
  };
  const updateQuestion = (i: number, j: number, key: keyof Question, value: string) => {
    const ex = [...data.exercices];
    const qs = [...ex[i].questions];
    qs[j] = { ...qs[j], [key]: value };
    ex[i] = { ...ex[i], questions: qs };
    syncJsonFromState({ ...data, exercices: ex });
  };
  const moveExo = (i: number, dir: number) => {
    const target = i + dir;
    if (target < 0 || target >= data.exercices.length) return;
    const ex = [...data.exercices];
    [ex[i], ex[target]] = [ex[target], ex[i]];
    syncJsonFromState({ ...data, exercices: ex });
  };
  const updateColLabel = (key: ColKey, value: string) => {
    setSettings((p) => ({ ...p, colLabels: { ...p.colLabels, [key]: value.trim() || COL_META[key] } }));
  };

  return (
    <div className="min-h-screen bg-ibm-gray-10 font-sans text-ibm-gray-90">
      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={(parsed) => {
          const clean = stripUnsupportedSections(parsed);
          setData(clean);
          setJsonText(JSON.stringify(clean, null, 2));
          setJsonError("");
          persist(clean);
        }}
        currentJsonText={jsonText}
      />

      <style>{`@media print { @page { size: ${settings.orientation}; margin: ${settings.typography.pageMargin}mm; } }`}</style>

      {selectedDevoirId === null ? (
        <DashboardView
          devoirs={devoirs}
          saveDevoirs={saveDevoirs}
          onOpenDevoir={handleOpenDevoir}
          setIsImportOpen={setIsImportOpen}
          setIsGuideOpen={setIsGuideOpen}
        />
      ) : (
        <>
          <EditorHeader
            settings={settings}
            setSettings={setSettings}
            onBack={() => setSelectedDevoirId(null)}
            onExport={handleDownload}
          />

          <div className="flex max-w-[1600px] mx-auto p-4 gap-6 items-start transition-all relative">
            <SettingsSidebar
              isOpen={isSidebarOpen}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              data={data}
              jsonText={jsonText}
              jsonError={jsonError}
              onJsonChange={parseJson}
              moveExo={moveExo}
              settings={settings}
              setSettings={setSettings}
              colors={colors}
              setColors={setColors}
              gridStyle={gridStyle}
              setGridStyle={setGridStyle}
              applyPreset={applyPreset}
              applyDensity={applyDensity}
              resetAllStyles={resetAllStyles}
              autoFit={autoFit}
              scaleStatus={scaleStatus}
              onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
            />

            <main className="flex-1 bg-white border border-ibm-gray-20 shadow-sm min-h-[800px] relative shrink-0">
              <DocumentSheet
                data={data}
                settings={settings}
                colors={colors}
                gridStyle={gridStyle}
                visibleCols={visibleCols}
                totalPoints={totalPoints}
                fitScale={fitScale}
                isFitted={isFitted}
                updateMeta={updateMeta}
                updateExo={updateExo}
                updateQuestion={updateQuestion}
                moveExo={moveExo}
                updateColLabel={updateColLabel}
              />
            </main>
          </div>
        </>
      )}
    </div>
  );
}
