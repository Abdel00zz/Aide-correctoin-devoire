import React from "react";
import { FileCode, X } from "lucide-react";

interface CodeEditorModalProps {
  value: string;
  error: string;
  onChange: (text: string) => void;
  onCancel: () => void;
  onSave: () => void;
}

/** Modale d'édition du JSON brut d'un devoir. */
export function CodeEditorModal({ value, error, onChange, onCancel, onSave }: CodeEditorModalProps) {
  return (
    <div className="fixed inset-0 bg-ibm-gray-100/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-xl max-w-2xl w-full flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 border-b border-ibm-gray-20 flex justify-between items-center bg-ibm-gray-10">
          <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-ibm-gray-100 flex items-center gap-2">
            <FileCode size={16} className="text-ibm-blue" />
            <span>Modifier le Code Source (JSON)</span>
          </h3>
          <button onClick={onCancel} className="text-ibm-gray-80 hover:text-ibm-gray-100 transition-colors p-1 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          <p className="text-xs text-ibm-gray-80">
            Vous éditez la structure brute de ce devoir. Assurez-vous d'avoir un format JSON valide conforme au schéma attendu.
          </p>
          <textarea
            className="w-full h-80 p-3 font-mono text-xs bg-ibm-gray-10 border border-ibm-gray-20 rounded-sm focus:border-ibm-blue outline-none resize-none"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
          />
          {error && (
            <div className="p-3 text-xs text-red-600 bg-red-50 border border-red-200 font-mono">{error}</div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-ibm-gray-20 bg-ibm-gray-10 flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 border border-ibm-gray-20 text-ibm-gray-80 hover:bg-white text-xs font-semibold rounded-sm transition-colors cursor-pointer">Annuler</button>
          <button onClick={onSave} className="px-4 py-2 bg-ibm-blue hover:bg-blue-700 text-white text-xs font-semibold rounded-sm transition-colors cursor-pointer">Enregistrer</button>
        </div>
      </div>
    </div>
  );
}
