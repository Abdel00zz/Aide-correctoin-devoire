import React from "react";
import { FileJson, Settings2, ArrowUp, ArrowDown, ChevronLeft, PanelLeftOpen } from "lucide-react";
import { ExamData, Settings } from "../../types";
import { DocColors, PresetName, DensityName, COL_META, COLOR_PRESETS } from "../../config/presets";
import { GridStyle } from "../../utils/gridStyles";

interface SliderProps {
  label: string; value: number; unit?: string;
  min: number; max: number; step: number;
  onChange: (v: number) => void;
}
function Slider({ label, value, unit = "", min, max, step, onChange }: SliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-ibm-gray-85">{label}</span>
        <span className="font-mono text-ibm-blue font-semibold">{value}{unit}</span>
      </div>
      <input type="range" className="w-full accent-ibm-blue" min={min} max={max} step={step}
        value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  );
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-2">{children}</h3>
);

interface SettingsSidebarProps {
  isOpen: boolean;
  activeTab: "json" | "appearance";
  setActiveTab: (t: "json" | "appearance") => void;
  data: ExamData;
  jsonText: string;
  jsonError: string;
  onJsonChange: (text: string) => void;
  moveExo: (i: number, dir: number) => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  colors: DocColors;
  setColors: React.Dispatch<React.SetStateAction<DocColors>>;
  gridStyle: GridStyle;
  setGridStyle: (s: GridStyle) => void;
  applyPreset: (p: PresetName) => void;
  applyDensity: (d: DensityName) => void;
  resetAllStyles: () => void;
  autoFit: (pages: number) => void;
  scaleStatus: string;
  onToggleSidebar: () => void;
}

const GRID_STYLES: { key: GridStyle; label: string }[] = [
  { key: "softtech", label: "Soft Tech" },
  { key: "training", label: "Formation IBM" },
  { key: "classic", label: "Classique" },
  { key: "minimalist", label: "Épuré (S.V.)" },
  { key: "editorial", label: "Éditorial" },
  { key: "boxed", label: "Compartiment" },
];

const PRESET_BUTTONS: { key: PresetName; label: string }[] = [
  { key: "softtech", label: "Soft Tech" },
  { key: "terracotta", label: "Terracotta" },
  { key: "encre", label: "Encre & Ardoise" },
  { key: "foret", label: "Forêt" },
  { key: "prune", label: "Prune" },
  { key: "sobre", label: "Sobre N&B" },
];

export function SettingsSidebar(props: SettingsSidebarProps) {
  const {
    isOpen, activeTab, setActiveTab, data, jsonText, jsonError, onJsonChange, moveExo,
    settings, setSettings, colors, setColors, gridStyle, setGridStyle,
    applyPreset, applyDensity, resetAllStyles, autoFit, scaleStatus, onToggleSidebar,
  } = props;
  const ty = settings.typography;
  const setTy = (patch: Partial<Settings["typography"]>) =>
    setSettings((p) => ({ ...p, typography: { ...p.typography, ...patch } }));

  const tabBtn = (tab: "json" | "appearance") =>
    `flex-1 py-3 text-xs uppercase tracking-wider font-mono font-semibold transition-colors ${activeTab === tab ? "text-ibm-blue border-b-2 border-ibm-blue" : "text-ibm-gray-80 hover:text-ibm-gray-100"}`;

  if (!isOpen) {
    return (
      <aside className="no-print w-12 flex-shrink-0 transition-all duration-300 ease-in-out">
        <button
          onClick={onToggleSidebar}
          className="sticky top-24 flex h-[calc(100vh-120px)] w-12 flex-col items-center justify-start gap-2 border border-ibm-gray-20 bg-white px-2 py-4 text-ibm-gray-100 shadow-sm hover:border-ibm-blue hover:text-ibm-blue"
          title="Afficher le panneau"
        >
          <PanelLeftOpen size={17} />
          <span className="[writing-mode:vertical-rl] rotate-180 font-mono text-[11px] font-bold uppercase tracking-wider">Panneau</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="no-print w-96 flex-shrink-0 transition-all duration-300 ease-in-out">
      <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-sm sticky top-24 max-h-[calc(100vh-120px)] flex flex-col">
        <div className="flex items-center gap-1 border-b border-ibm-gray-20 bg-ibm-gray-10/50 pr-1.5">
          <button className={tabBtn("json")} onClick={() => setActiveTab("json")}>
            <FileJson size={14} className="inline mr-1.5 mb-0.5" /> Contenu
          </button>
          <button className={tabBtn("appearance")} onClick={() => setActiveTab("appearance")}>
            <Settings2 size={14} className="inline mr-1.5 mb-0.5" /> Apparence
          </button>
          <button
            onClick={onToggleSidebar}
            className="ml-1 flex h-8 items-center gap-1 border border-ibm-gray-20 bg-white px-2 font-mono text-[10px] font-bold uppercase tracking-wider text-ibm-gray-80 hover:border-ibm-blue hover:text-ibm-blue"
            title="Masquer le panneau"
          >
            <ChevronLeft size={14} />
            Masquer
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {activeTab === "json" ? (
            <div className="space-y-4 flex flex-col h-full">
              <textarea
                className="w-full h-[550px] p-3 font-mono text-xs bg-ibm-gray-10 border border-ibm-gray-20 outline-none focus:border-ibm-blue rounded-sm resize-y"
                value={jsonText}
                onChange={(e) => onJsonChange(e.target.value)}
                spellCheck={false}
              />
              {jsonError ? (
                <div className="p-2 text-xs text-red-600 bg-red-50 border border-red-200">{jsonError}</div>
              ) : (
                <div className="p-2 text-xs text-green-700 bg-green-50 border border-green-200 flex items-center justify-between">
                  <span>JSON valide</span>
                  <span className="font-mono">{data.exercices.length} exo(s)</span>
                </div>
              )}
              <div className="bg-ibm-gray-10 border border-ibm-gray-20 p-3 rounded-sm space-y-2">
                <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 mb-2 font-semibold">Ordre des exercices</h3>
                {data.exercices.map((ex, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white border border-ibm-gray-20 px-2 py-1.5 rounded-sm shadow-sm text-sm">
                    <div className="flex-1 truncate">{ex.titre || `Exercice ${i + 1}`}</div>
                    <div className="flex gap-1">
                      <button onClick={() => moveExo(i, -1)} className="p-1 border border-ibm-gray-20 hover:bg-ibm-gray-10 rounded-sm" disabled={i === 0}><ArrowUp size={14} /></button>
                      <button onClick={() => moveExo(i, 1)} className="p-1 border border-ibm-gray-20 hover:bg-ibm-gray-10 rounded-sm" disabled={i === data.exercices.length - 1}><ArrowDown size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 text-sm">
              <div className="space-y-3">
                <SectionTitle>Colonnes à afficher</SectionTitle>
                {settings.cols.map((c) => (
                  <label key={c} className="flex items-center justify-between cursor-pointer py-1 hover:bg-ibm-gray-10/50 px-1 rounded-sm">
                    <span className="text-ibm-gray-90 font-medium">{COL_META[c]}</span>
                    <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={settings.show[c]}
                      onChange={(e) => setSettings({ ...settings, show: { ...settings.show, [c]: e.target.checked } })} />
                  </label>
                ))}
              </div>

              <div className="space-y-3">
                <SectionTitle>Thèmes prédéfinis</SectionTitle>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_BUTTONS.map(({ key, label }) => (
                    <button key={key} onClick={() => applyPreset(key)}
                      className="px-3 py-1.5 text-xs font-semibold border-l-4 hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90"
                      style={{ backgroundColor: COLOR_PRESETS[key].headBg, borderLeftColor: COLOR_PRESETS[key].accent }}>
                      {label}
                    </button>
                  ))}
                  <button onClick={resetAllStyles} className="px-3 py-1.5 bg-white border border-ibm-gray-20 text-xs font-semibold hover:bg-ibm-gray-10 text-ibm-gray-100">Réinitialiser</button>
                </div>
              </div>

              <div className="space-y-3 bg-ibm-gray-10/50 p-3 rounded-sm border border-ibm-gray-20">
                <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-1.5">Design de la Grille</h3>
                <div className="grid grid-cols-2 gap-2">
                  {GRID_STYLES.map(({ key, label }) => (
                    <button key={key} onClick={() => setGridStyle(key)}
                      className={`px-2.5 py-1.5 rounded-sm text-xs font-mono font-medium border uppercase tracking-tight transition-all text-center ${gridStyle === key ? "bg-ibm-blue text-white border-ibm-blue shadow-sm" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SectionTitle>Couleurs personnalisées</SectionTitle>
                <div className="space-y-2">
                  {([
                    ["Barème & Points", "accent"],
                    ["Titres d'exercice", "head"],
                    ["Fond des entêtes", "headBg"],
                    ["Lignes alternées (zebra)", "zebra"],
                  ] as const).map(([label, key]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-xs">{label}</span>
                      <input type="color" className="w-8 h-6 border cursor-pointer border-ibm-gray-20 rounded-sm outline-none"
                        value={(colors as any)[key]} onChange={(e) => setColors({ ...colors, [key]: e.target.value })} />
                    </div>
                  ))}
                  <label className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs">Activer les bandes alternées</span>
                    <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={colors.zebraOn}
                      onChange={(e) => setColors({ ...colors, zebraOn: e.target.checked })} />
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <SectionTitle>Densité & Typographie</SectionTitle>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-xs text-ibm-gray-80">Densité globale</label>
                    <select className="w-full text-xs font-mono border border-ibm-gray-20 bg-white px-2 py-1.5 rounded-sm outline-none"
                      value={ty.density} onChange={(e) => applyDensity(e.target.value as DensityName)}>
                      <option value="confort">Confort</option>
                      <option value="compact">Compact (gain-place)</option>
                      <option value="dense">Dense</option>
                      <option value="ultra">Ultra-dense</option>
                    </select>
                  </div>
                  <Slider label="Taille police tableau" unit="px" min={9} max={16} step={0.5} value={ty.docFs} onChange={(v) => setTy({ docFs: v })} />
                  <Slider label="Taille police barème" unit="px" min={9} max={18} step={0.5} value={ty.baremeFs} onChange={(v) => setTy({ baremeFs: v })} />
                  <Slider label="Hauteur de ligne (padding)" unit="px" min={2} max={14} step={1} value={ty.rowPad} onChange={(v) => setTy({ rowPad: v })} />
                </div>
              </div>

              <div className="space-y-3">
                <SectionTitle>Largeur des colonnes</SectionTitle>
                <p className="text-[11px] text-ibm-gray-80 -mt-1 leading-snug">Répartition proportionnelle de la largeur entre les colonnes affichées.</p>
                {settings.cols.filter((c) => settings.show[c]).map((c) => (
                  <div key={c}>
                    <Slider label={COL_META[c]} min={4} max={70} step={1}
                      value={settings.colWidths[c]}
                      onChange={(v) => setSettings((p) => ({ ...p, colWidths: { ...p.colWidths, [c]: v } }))} />
                  </div>
                ))}
              </div>

              <div className="space-y-3 bg-ibm-gray-10 p-3 rounded-sm border border-ibm-gray-20">
                <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-100 font-semibold border-b border-ibm-gray-20 pb-2">Mise en page · impression</h3>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-medium">Fusionner les tableaux</span>
                  <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={settings.fuse}
                    onChange={(e) => setSettings({ ...settings, fuse: e.target.checked })} />
                </label>
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-ibm-gray-90">Texte imprimé</span>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      ["color", "Coloré"],
                      ["bw", "Noir & blanc"],
                    ] as const).map(([mode, label]) => {
                      const active = (settings.printTextMode || "color") === mode;
                      return (
                        <button
                          key={mode}
                          onClick={() => setSettings((p) => ({ ...p, printTextMode: mode }))}
                          className={`px-2 py-1.5 rounded-sm text-[11px] font-mono font-semibold uppercase border transition-all ${
                            active ? "bg-ibm-blue text-white border-ibm-blue" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Slider label="Marge impression" unit="mm" min={0} max={24} step={1} value={ty.pageMargin} onChange={(v) => setTy({ pageMargin: v })} />
                <Slider label="Espace entre exercices" unit="px" min={0} max={36} step={2} value={ty.exoGap} onChange={(v) => setTy({ exoGap: v })} />
                <div className="pt-3 border-t border-ibm-gray-20 space-y-2">
                  <span className="text-xs font-semibold text-ibm-gray-100 block">⤢ Ajustement automatique</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => autoFit(1)} className="px-2 py-1.5 bg-ibm-blue hover:bg-blue-700 text-white rounded-sm text-xs font-medium font-mono text-center">Sur 1 Page</button>
                    <button onClick={() => autoFit(2)} className="px-2 py-1.5 bg-ibm-gray-80 hover:bg-ibm-gray-100 text-white rounded-sm text-xs font-medium font-mono text-center">Sur 2 Pages</button>
                  </div>
                  {scaleStatus && (
                    <div className="p-2 border border-green-200 bg-green-50 text-green-800 text-xs font-mono rounded-sm leading-snug">{scaleStatus}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
