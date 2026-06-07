import React from "react";
import { ChevronLeft } from "lucide-react";
import { Settings } from "../../types";

interface EditorHeaderProps {
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  onBack: () => void;
  onGuide: () => void;
  onImport: () => void;
  onExport: () => void;
}

export function EditorHeader({ settings, setSettings, onBack, onGuide, onImport, onExport }: EditorHeaderProps) {
  const btn = "px-3 py-1.5 text-sm font-medium border border-ibm-gray-20 text-ibm-gray-80 hover:bg-ibm-gray-10 rounded-sm transition-colors";

  return (
    <header className="bg-white border-b border-ibm-gray-20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-2.5 py-1.5 border border-ibm-gray-20 text-ibm-gray-100 hover:bg-ibm-gray-10 rounded-sm text-xs font-mono font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer shadow-xs active:scale-97 select-none"
          title="Retour au Tableau de Bord principal"
        >
          <ChevronLeft size={14} />
          <span>Tableau de Bord</span>
        </button>
        <div className="h-5 w-[1px] bg-ibm-gray-20" />
        <h1 className="text-sm font-semibold m-0 leading-none flex items-center gap-1.5">
          <span className="text-ibm-gray-100">Correcteur de Devoirs</span>
          <span className="text-ibm-gray-30 text-xs font-mono">/</span>
          <span dir="rtl" className="font-sans text-xs text-ibm-blue font-medium leading-none">مساعد تصحيح الفروض</span>
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer mr-2">
          <span className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80">Éditer (Double-clic)</span>
          <input
            type="checkbox"
            className="accent-ibm-blue w-4 h-4 cursor-pointer"
            checked={settings.editMode}
            onChange={(e) => setSettings({ ...settings, editMode: e.target.checked })}
          />
        </label>

        <select
          className="text-sm border border-ibm-gray-20 bg-ibm-gray-10 px-2 py-1.5 rounded-sm outline-none font-mono"
          value={settings.orientation}
          onChange={(e) => setSettings({ ...settings, orientation: e.target.value as any })}
        >
          <option value="landscape">Paysage</option>
          <option value="portrait">Portrait</option>
        </select>

        <button onClick={onGuide} className={btn}>Guide</button>
        <button onClick={onImport} className={btn}>Importer / Coller</button>
        <button onClick={onExport} className={btn}>Exporter</button>
        <button onClick={() => window.print()} className="px-4 py-1.5 text-sm font-medium bg-ibm-blue text-white rounded-sm hover:bg-blue-700 transition-colors">
          Imprimer
        </button>
      </div>
    </header>
  );
}
