import React from "react";
import { Download, X } from "lucide-react";
import { Devoir } from "../../types";

interface BatchExportModalProps {
  devoirs: Devoir[];
  selection: Record<string, boolean>;
  onToggle: (id: string, checked: boolean) => void;
  onCancel: () => void;
  onExport: () => void;
}

/** Modale de sélection pour l'export groupé de devoirs. */
export function BatchExportModal({ devoirs, selection, onToggle, onCancel, onExport }: BatchExportModalProps) {
  const count = devoirs.filter((d) => selection[d.id]).length;

  return (
    <div className="fixed inset-0 bg-ibm-gray-100/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-xl max-w-md w-full flex flex-col">
        <div className="px-6 py-4 border-b border-ibm-gray-20 flex justify-between items-center bg-ibm-gray-10">
          <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-ibm-gray-100 flex items-center gap-2">
            <Download size={16} className="text-ibm-blue" />
            <span>Exportation Groupée (JSON)</span>
          </h3>
          <button onClick={onCancel} className="text-ibm-gray-80 hover:text-ibm-gray-100 transition-colors p-1 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <p className="text-xs text-ibm-gray-80">
            Vous allez exporter les {count} devoir(s) sélectionné(s) dans un seul fichier JSON de collection.
          </p>
          <div className="max-h-48 overflow-y-auto border border-ibm-gray-20 rounded-sm p-3 bg-ibm-gray-10 space-y-2">
            {devoirs.map((d) => (
              <label key={d.id} className="flex items-center gap-2 text-xs text-ibm-gray-90 cursor-pointer">
                <input type="checkbox" className="accent-ibm-blue w-3.5 h-3.5" checked={selection[d.id] || false}
                  onChange={(e) => onToggle(d.id, e.target.checked)} />
                <span className="truncate font-medium">{d.name}</span>
                <span className="text-[10px] font-mono text-ibm-gray-80 flex-shrink-0">({d.tech})</span>
              </label>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-ibm-gray-20 bg-ibm-gray-10 flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 border border-ibm-gray-20 text-ibm-gray-80 hover:bg-white text-xs font-semibold rounded-sm transition-colors cursor-pointer">Annuler</button>
          <button onClick={onExport} className="px-4 py-2 bg-ibm-blue hover:bg-blue-700 text-white text-xs font-semibold rounded-sm transition-colors cursor-pointer">Exporter la sélection</button>
        </div>
      </div>
    </div>
  );
}
