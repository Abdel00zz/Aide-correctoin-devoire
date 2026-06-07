import React, { useState } from "react";
import { Devoir, ExamData } from "../types";
import { 
  Folder, PlusCircle, Upload, Download, BookOpen, 
  Search, X, Edit, FileCode, Trash2, Check, ArrowRight 
} from "lucide-react";

interface DashboardViewProps {
  devoirs: Devoir[];
  saveDevoirs: (newDevoirs: Devoir[]) => void;
  onOpenDevoir: (id: string) => void;
  setIsImportOpen: (open: boolean) => void;
  setIsGuideOpen: (open: boolean) => void;
}

export function DashboardView({
  devoirs,
  saveDevoirs,
  onOpenDevoir,
  setIsImportOpen,
  setIsGuideOpen
}: DashboardViewProps) {
  // Local dashboard filtering / search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTechFilter, setSelectedTechFilter] = useState("Tous");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Selection mapping for batch exports
  const [exportSelectionMap, setExportSelectionMap] = useState<Record<string, boolean>>({});
  const [isExportBatchModalOpen, setIsExportBatchModalOpen] = useState(false);

  // Inline renaming states
  const [renamingDevoirId, setRenamingDevoirId] = useState<string | null>(null);
  const [renamingNameValue, setRenamingNameValue] = useState("");

  // Inline tech/category edit states
  const [editingTechDevoirId, setEditingTechDevoirId] = useState<string | null>(null);

  // Direct raw JSON source editing states
  const [editingCodeDevoirId, setEditingCodeDevoirId] = useState<string | null>(null);
  const [rawCodeText, setRawCodeText] = useState("");
  const [codeError, setCodeError] = useState("");

  // --- ACTIONS ---
  
  // Create default new devoir
  const handleCreateDevoir = () => {
    const defaultExamData: ExamData = {
      examen: "Évaluation de Classe / Classe d'Évaluation",
      matiere: "Mathématiques",
      session: "Semestre 1",
      exercices: [
        {
          titre: "Exercice 1 - Analyse Mathématique",
          points: 5,
          intro: "Résoudre les équations différencielles et étudier la fonction.",
          questions: [
            { q: "1) Montrer que f(x) est continue sur IR", b: "1", tech: "Limites de f en +inf et -inf", ans: "f(x) est continue" },
            { q: "2) Résoudre f'(x) = 0", b: "1.5", tech: "Dérivée classique", ans: "x = ln(2)" },
            { q: "3) Dresser le tableau de variation", b: "2.5", tech: "Signe de f'(x)", ans: "Croissant sur [ln(2), +inf[" }
          ]
        }
      ]
    };

    const newDev: Devoir = {
      id: "dev_" + Date.now(),
      name: `Nouvelle Évaluation #${devoirs.length + 1}`,
      tech: "Mathématiques",
      createdAt: new Date().toLocaleDateString("fr-FR"),
      data: defaultExamData
    };

    saveDevoirs([newDev, ...devoirs]);

    // Automatically check for export selection
    setExportSelectionMap(prev => ({ ...prev, [newDev.id]: true }));
    
    // Automatically open the newly created devoir
    onOpenDevoir(newDev.id);
  };

  const handleDeleteDevoir = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Voulez-vous vraiment supprimer ce devoir ?")) {
      const updated = devoirs.filter(d => d.id !== id);
      saveDevoirs(updated);
      
      const newSel = { ...exportSelectionMap };
      delete newSel[id];
      setExportSelectionMap(newSel);
    }
  };

  // Renaming actions
  const startRename = (dev: Devoir, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingDevoirId(dev.id);
    setRenamingNameValue(dev.name);
  };

  const handleSaveRename = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!renamingNameValue.trim()) {
      alert("Le nom de l'évaluation ne peut pas être vide.");
      return;
    }
    const updated = devoirs.map(d => {
      if (d.id === id) {
        return {
          ...d,
          name: renamingNameValue.trim(),
          data: {
            ...d.data,
            examen: renamingNameValue.trim()
          }
        };
      }
      return d;
    });
    saveDevoirs(updated);
    setRenamingDevoirId(null);
  };

  // Category/tech actions
  const startEditTech = (dev: Devoir, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTechDevoirId(dev.id);
  };

  const handleSaveTech = (id: string, techValue: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    const updated = devoirs.map(d => {
      if (d.id === id) {
        return { ...d, tech: techValue };
      }
      return d;
    });
    saveDevoirs(updated);
    setEditingTechDevoirId(null);
  };

  // Direct Code editing actions
  const openCodeEditor = (dev: Devoir, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCodeDevoirId(dev.id);
    setRawCodeText(JSON.stringify(dev.data, null, 2));
    setCodeError("");
  };

  const handleSaveRawCode = () => {
    try {
      const parsedData = JSON.parse(rawCodeText);
      if (!parsedData.exercices || !Array.isArray(parsedData.exercices)) {
        throw new Error("La clé 'exercices' doit être un tableau.");
      }
      
      const updated = devoirs.map(d => {
        if (d.id === editingCodeDevoirId) {
          return {
            ...d,
            data: parsedData,
            name: parsedData.examen || d.name
          };
        }
        return d;
      });
      
      saveDevoirs(updated);
      setEditingCodeDevoirId(null);
    } catch (e: any) {
      setCodeError("JSON Non Valide: " + e.message);
    }
  };

  // Batch Export execution
  const handleBatchExport = () => {
    const selectedDevoirs = devoirs.filter(d => exportSelectionMap[d.id]);
    if (selectedDevoirs.length === 0) return;

    const dataBlob = JSON.stringify(selectedDevoirs, null, 2);
    const blob = new Blob([dataBlob], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `collection_devoirs_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setIsExportBatchModalOpen(false);
  };

  // Filter criteria computation
  const filteredDevoirs = devoirs.filter(d => {
    const matchedQuery = d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (d.tech && d.tech.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchedTech = selectedTechFilter === "Tous" || (d.tech || "").toLowerCase() === selectedTechFilter.toLowerCase();
    return matchedQuery && matchedTech;
  });

  return (
    <div className="max-w-[1250px] mx-auto px-6 py-10 space-y-8 animate-fade-in no-print">
      
      {/* RAW JSON CODE EDITOR MODAL */}
      {editingCodeDevoirId && (
        <div className="fixed inset-0 bg-ibm-gray-100/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-xl max-w-2xl w-full flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-ibm-gray-20 flex justify-between items-center bg-ibm-gray-10">
              <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-ibm-gray-100 flex items-center gap-2">
                <FileCode size={16} className="text-ibm-blue" />
                <span>Modifier le Code Source (JSON)</span>
              </h3>
              <button 
                onClick={() => setEditingCodeDevoirId(null)}
                className="text-ibm-gray-80 hover:text-ibm-gray-100 transition-colors p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              <p className="text-xs text-ibm-gray-80">
                Vous éditez la structure brute de ce devoir. Assurez-vous d'avoir un format JSON valide conforme au schéma attendu.
              </p>
              
              <textarea
                className="w-full h-80 p-3 font-mono text-xs bg-ibm-gray-10 border border-ibm-gray-20 rounded-sm focus:border-ibm-blue outline-none resize-none"
                value={rawCodeText}
                onChange={(e) => {
                  setRawCodeText(e.target.value);
                  setCodeError("");
                }}
                spellCheck={false}
              />
              
              {codeError && (
                <div className="p-3 text-xs text-red-600 bg-red-50 border border-red-200 font-mono">
                  {codeError}
                </div>
              )}
            </div>
            
            <div className="px-6 py-4 border-t border-ibm-gray-20 bg-ibm-gray-10 flex justify-end gap-3">
              <button
                onClick={() => setEditingCodeDevoirId(null)}
                className="px-4 py-2 border border-ibm-gray-20 text-ibm-gray-80 hover:bg-white text-xs font-semibold rounded-sm transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveRawCode}
                className="px-4 py-2 bg-ibm-blue hover:bg-blue-700 text-white text-xs font-semibold rounded-sm transition-colors cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BATCH EXPORT MODAL */}
      {isExportBatchModalOpen && (
        <div className="fixed inset-0 bg-ibm-gray-100/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-xl max-w-md w-full flex flex-col">
            <div className="px-6 py-4 border-b border-ibm-gray-20 flex justify-between items-center bg-ibm-gray-10">
              <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-ibm-gray-100 flex items-center gap-2">
                <Download size={16} className="text-ibm-blue" />
                <span>Exportation Groupée (JSON)</span>
              </h3>
              <button 
                onClick={() => setIsExportBatchModalOpen(false)}
                className="text-ibm-gray-80 hover:text-ibm-gray-100 transition-colors p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-sm">
              <p className="text-xs text-ibm-gray-80">
                Vous allez exporter les {devoirs.filter(d => exportSelectionMap[d.id]).length} devoir(s) sélectionné(s) dans un seul fichier JSON de collection de devoirs.
              </p>
              
              <div className="max-h-48 overflow-y-auto border border-ibm-gray-20 rounded-sm p-3 bg-ibm-gray-10 space-y-2">
                {devoirs.map(d => (
                  <label key={d.id} className="flex items-center gap-2 text-xs text-ibm-gray-90 cursor-pointer">
                    <input
                      type="checkbox"
                      className="accent-ibm-blue w-3.5 h-3.5"
                      checked={exportSelectionMap[d.id] || false}
                      onChange={(e) => {
                        setExportSelectionMap(prev => ({ ...prev, [d.id]: e.target.checked }));
                      }}
                    />
                    <span className="truncate font-medium">{d.name}</span>
                    <span className="text-[10px] font-mono text-ibm-gray-80 flex-shrink-0">({d.tech})</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-ibm-gray-20 bg-ibm-gray-10 flex justify-end gap-3">
              <button
                onClick={() => setIsExportBatchModalOpen(false)}
                className="px-4 py-2 border border-ibm-gray-20 text-ibm-gray-80 hover:bg-white text-xs font-semibold rounded-sm transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleBatchExport}
                className="px-4 py-2 bg-ibm-blue hover:bg-blue-700 text-white text-xs font-semibold rounded-sm transition-colors cursor-pointer"
              >
                Exporter la sélection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Dashboard section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-ibm-gray-20">
        <div>
          <h2 className="text-xl font-serif font-bold text-ibm-gray-100 flex items-center gap-2">
            <span>Correcteur de Devoirs</span>
            <span className="text-ibm-gray-30 text-sm font-mono">/</span>
            <span dir="rtl" className="font-sans text-base text-ibm-blue font-medium leading-none">مساعد تصحيح الفروض</span>
          </h2>
          <p className="text-xs text-ibm-gray-80 mt-0.5">
            Élaboration rapide de barèmes de notation et grilles de correction académiques.
          </p>
        </div>

        {/* Global actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleCreateDevoir} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-ibm-blue text-white hover:bg-blue-700 font-semibold text-xs uppercase tracking-wider font-mono rounded-sm transition-all shadow-sm cursor-pointer"
          >
            <PlusCircle size={13} />
            <span>Nouveau Devoir</span>
          </button>
          
          <button 
            onClick={() => setIsImportOpen(true)} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-ibm-gray-20 text-ibm-gray-100 hover:bg-ibm-gray-10 font-bold text-xs uppercase tracking-wider font-mono rounded-sm transition-all cursor-pointer shadow-xs"
          >
            <Upload size={13} />
            <span>Importer</span>
          </button>
          
          <button 
            onClick={() => setIsExportBatchModalOpen(true)}
            disabled={devoirs.filter(d => exportSelectionMap[d.id]).length === 0}
            className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-sm font-bold text-xs uppercase tracking-wider font-mono transition-all ${
              devoirs.filter(d => exportSelectionMap[d.id]).length > 0
                ? "bg-white border-ibm-gray-20 text-ibm-gray-100 hover:bg-ibm-gray-10 cursor-pointer shadow-xs"
                : "bg-ibm-gray-10 border-ibm-gray-20 text-ibm-gray-30 cursor-not-allowed opacity-50"
            }`}
          >
            <Download size={13} />
            <span>Exporter ({devoirs.filter(d => exportSelectionMap[d.id]).length})</span>
          </button>

          <button 
            onClick={() => setIsGuideOpen(true)} 
            className="px-2.5 py-1.5 bg-white border border-ibm-gray-20 text-ibm-gray-100 hover:bg-ibm-gray-10 font-bold text-xs uppercase tracking-wider font-mono rounded-sm transition-all cursor-pointer shadow-xs"
            title="Consulter le Guide d'utilisation"
          >
            <span>Guide</span>
          </button>
        </div>
      </div>

      {/* Slim statistics ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-ibm-gray-10 border border-ibm-gray-20 px-4 py-2 bg-gradient-to-r from-ibm-gray-10 to-white rounded-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono text-ibm-gray-80">
          <span className="flex items-center gap-1.5 font-bold text-ibm-gray-100">
            📊 <span className="text-ibm-blue">{devoirs.length}</span> Devoir{devoirs.length > 1 ? 's' : ''} enregistré{devoirs.length > 1 ? 's' : ''}
          </span>
          <span className="text-ibm-gray-20 hidden sm:inline">|</span>
          <span className="flex items-center gap-1">
            📚 <span className="text-ibm-gray-100 font-semibold">{Array.from(new Set(devoirs.map(d => d.tech || "Sciences"))).length}</span> Discipline{Array.from(new Set(devoirs.map(d => d.tech || "Sciences"))).length > 1 ? 's' : ''}
          </span>
          <span className="text-ibm-gray-20 hidden sm:inline">|</span>
          <span className="flex items-center gap-1">
            ☑️ <span className="text-ibm-gray-100 font-semibold">{devoirs.filter(d => exportSelectionMap[d.id]).length}</span> Sélectionné{devoirs.filter(d => exportSelectionMap[d.id]).length > 1 ? 's' : ''} pour export
          </span>
        </div>
        
        {devoirs.length > 0 && (
          <button 
            onClick={() => {
              const allChecked = devoirs.every(d => exportSelectionMap[d.id]);
              const newMap: Record<string, boolean> = {};
              devoirs.forEach(d => {
                newMap[d.id] = !allChecked;
              });
              setExportSelectionMap(newMap);
            }}
            className="text-xs text-ibm-blue font-mono font-bold hover:underline cursor-pointer text-left sm:text-right"
          >
            {devoirs.every(d => exportSelectionMap[d.id]) ? "Tout décocher" : "Tout cocher pour exporter"}
          </button>
        )}
      </div>

      {/* Filters and View Toggles interface */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white border border-ibm-gray-20 p-3 rounded-sm shadow-xs">
        {/* Search Input & View Toggles */}
        <div className="flex items-center gap-3 max-w-xl w-full">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ibm-gray-80" size={14} />
            <input
              type="text"
              placeholder="Rechercher par titre ou discipline..."
              className="w-full pl-8 pr-8 py-1.5 border border-ibm-gray-20 bg-ibm-gray-10 rounded-sm outline-none focus:border-ibm-blue text-xs font-mono transition-colors"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ibm-gray-85 hover:text-ibm-gray-100 cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* View Toggles */}
          <div className="flex border border-ibm-gray-20 rounded-sm overflow-hidden text-xs font-mono p-0.5 bg-ibm-gray-10 shrink-0 select-none">
            <button 
              onClick={() => setViewMode("grid")}
              className={`px-2.5 py-1 rounded-xs transition-all ${viewMode === "grid" ? "bg-white text-ibm-blue font-bold shadow-xs border border-ibm-gray-20/40" : "text-ibm-gray-80 hover:text-ibm-gray-100"}`}
              title="Affichage en Grille"
            >
              Grille
            </button>
            <button 
              onClick={() => setViewMode("list")}
              className={`px-2.5 py-1 rounded-xs transition-all ${viewMode === "list" ? "bg-white text-ibm-blue font-bold shadow-xs border border-ibm-gray-20/40" : "text-ibm-gray-80 hover:text-ibm-gray-100"}`}
              title="Affichage en Liste"
            >
              Liste
            </button>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-0.5 scrollbar-thin">
          <span className="text-[10px] text-ibm-gray-80 font-mono uppercase tracking-wider whitespace-nowrap">Discipline:</span>
          <div className="flex items-center gap-1.5">
            {["Tous", "Mathématiques", "Sciences", "Physique", "Informatique", "Divers"].map(cat => {
              const isActive = selectedTechFilter === cat;
              const count = cat === "Tous" 
                ? devoirs.length 
                : devoirs.filter(d => (d.tech || "Sciences").toLowerCase() === cat.toLowerCase()).length;
              
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedTechFilter(cat)}
                  className={`px-2.5 py-0.5 text-xs font-mono rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-ibm-gray-100 border-ibm-gray-100 text-white font-medium shadow-xs"
                      : "bg-white border-ibm-gray-20 text-ibm-gray-85 hover:bg-ibm-gray-10"
                  }`}
                >
                  {cat} {count > 0 && <span className="text-[9px] opacity-75 ml-0.5 font-bold">({count})</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredDevoirs.length === 0 ? (
        <div className="border border-dashed border-ibm-gray-20 rounded-sm p-12 text-center bg-white space-y-2.5 shadow-xs">
          <Folder size={36} className="mx-auto text-ibm-gray-30" />
          <h4 className="text-xs font-semibold uppercase tracking-wider font-mono text-ibm-gray-100">Aucun devoir trouvé</h4>
          <p className="text-xs text-ibm-gray-80 max-w-sm mx-auto">
            Aucun devoir de correction ne correspond à votre recherche ou filtre par discipline.
          </p>
          <div className="pt-1.5 flex justify-center gap-2">
            <button 
              onClick={() => { setSearchQuery(""); setSelectedTechFilter("Tous"); }}
              className="px-2.5 py-1.5 border border-ibm-gray-20 hover:bg-ibm-gray-10 text-ibm-gray-100 font-bold text-[11px] uppercase tracking-wider font-mono rounded-sm transition-colors cursor-pointer"
            >
              Réinitialiser
            </button>
            <button 
              onClick={handleCreateDevoir}
              className="px-3.5 py-1.5 bg-ibm-blue hover:bg-blue-700 text-white font-bold text-[11px] uppercase tracking-wider font-mono rounded-sm transition-colors cursor-pointer"
            >
              Nouveau Devoir
            </button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW MODE */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDevoirs.map(dev => {
            const totalPts = dev.data?.exercices?.reduce((acc, ex) => {
              const p = parseFloat(String(ex.points));
              return acc + (isNaN(p) ? 0 : p);
            }, 0) || 0;
            
            const isSelected = exportSelectionMap[dev.id] || false;
            
            return (
              <div 
                key={dev.id}
                onClick={() => onOpenDevoir(dev.id)}
                className="group bg-white border border-ibm-gray-20 hover:border-ibm-blue rounded-sm p-4 hover:shadow-xs transition-all duration-150 cursor-pointer flex flex-col justify-between h-[155px] relative"
              >
                {/* Top header with checkbox */}
                <div className="flex items-center justify-between gap-4 mb-1">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <Folder size={12} className="text-ibm-blue flex-shrink-0" />
                    
                    {editingTechDevoirId === dev.id ? (
                      <select
                        onClick={(e) => e.stopPropagation()}
                        value={dev.tech}
                        onChange={(e) => handleSaveTech(dev.id, e.target.value, e)}
                        className="text-[10px] uppercase font-mono tracking-widest text-ibm-gray-100 bg-white border border-ibm-gray-20 px-1.5 py-0.5 rounded-sm outline-none focus:border-ibm-blue font-semibold"
                        autoFocus
                      >
                        <option value="Mathématiques">Mathématiques</option>
                        <option value="Sciences">Sciences</option>
                        <option value="Physique">Physique</option>
                        <option value="Informatique">Informatique</option>
                        <option value="Divers">Divers</option>
                      </select>
                    ) : (
                      <span 
                        onDoubleClick={(e) => startEditTech(dev, e)}
                        className="text-[9px] uppercase font-mono tracking-wider text-ibm-gray-85 truncate bg-ibm-gray-10 hover:bg-ibm-gray-20 px-1.5 py-0.5 rounded-xs font-bold cursor-pointer transition-colors"
                        title="Double-cliquer pour modifier la discipline"
                      >
                        {dev.tech || "Sciences"}
                      </span>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    onClick={(e) => e.stopPropagation()}
                    checked={isSelected}
                    onChange={(e) => {
                      setExportSelectionMap(prev => ({ ...prev, [dev.id]: e.target.checked }));
                    }}
                    className="accent-ibm-blue w-3.5 h-3.5 cursor-pointer"
                    title="Sélectionner pour export"
                  />
                </div>

                {/* Name & metadata */}
                <div className="flex-1 my-1">
                  {renamingDevoirId === dev.id ? (
                    <div 
                      className="flex items-center gap-1 border border-ibm-blue bg-ibm-gray-10 rounded-sm p-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={renamingNameValue}
                        onChange={(e) => setRenamingNameValue(e.target.value)}
                        className="bg-transparent text-xs font-sans text-ibm-gray-100 w-full focus:outline-none px-1"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveRename(dev.id);
                          if (e.key === "Escape") setRenamingDevoirId(null);
                        }}
                      />
                      <button 
                        onClick={(e) => handleSaveRename(dev.id, e)}
                        className="p-0.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-sm border border-green-20 flex-shrink-0 cursor-pointer"
                      >
                        <Check size={11} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setRenamingDevoirId(null); }}
                        className="p-0.5 bg-white hover:bg-ibm-gray-10 text-ibm-gray-85 rounded-sm border border-ibm-gray-20 flex-shrink-0 cursor-pointer"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ) : (
                    <h3 
                      onDoubleClick={(e) => startRename(dev, e)}
                      className="text-xs font-sans font-bold text-ibm-gray-100 line-clamp-2 leading-tight group-hover:text-ibm-blue transition-colors"
                      title="Double-cliquer pour renommer"
                    >
                      {dev.name}
                    </h3>
                  )}
                  
                  {/* Detailed counter bullets */}
                  <div className="text-[10px] text-ibm-gray-80 mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 font-mono">
                    <span className="font-semibold text-ibm-gray-90">{dev.data?.exercices?.length || 0} ex.</span>
                    <span className="text-ibm-gray-25">•</span>
                    <span className="text-ibm-blue font-bold">{totalPts} pts</span>
                    <span className="text-ibm-gray-25">•</span>
                    <span className="text-ibm-gray-70">{dev.createdAt}</span>
                  </div>
                </div>

                {/* Bottom line actions */}
                <div className="border-t border-ibm-gray-10 pt-2 flex items-center justify-between text-xs no-print text-ibm-gray-80 select-none">
                  <span className="font-mono text-[9px] uppercase font-bold text-ibm-blue tracking-wider flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    Correction <ArrowRight size={10} />
                  </span>
                  
                  <div className="flex items-center gap-1">
                    {/* Rename trigger */}
                    <button
                      onClick={(e) => startRename(dev, e)}
                      className="p-1 hover:text-ibm-blue hover:bg-ibm-gray-10 rounded-xs transition-colors text-ibm-gray-75 cursor-pointer"
                      title="Renommer le devoir"
                    >
                      <Edit size={12} />
                    </button>

                    {/* Code raw editor direct trigger */}
                    <button
                      onClick={(e) => openCodeEditor(dev, e)}
                      className="p-1 hover:text-ibm-blue hover:bg-ibm-gray-10 rounded-xs transition-colors text-ibm-gray-75 cursor-pointer"
                      title="Modifier le JSON brut"
                    >
                      <FileCode size={12} />
                    </button>
                    
                    {/* Delete trigger */}
                    <button
                      onClick={(e) => handleDeleteDevoir(dev.id, e)}
                      className="p-1 hover:text-red-600 hover:bg-red-50 rounded-xs transition-colors text-ibm-gray-75 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW MODE (TABULAR LIST) */
        <div className="border border-ibm-gray-20 rounded-sm overflow-hidden bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-ibm-gray-10 text-ibm-gray-85 font-mono border-b border-ibm-gray-20 text-[10px] uppercase tracking-wider">
                  <th className="p-3 w-10 text-center">Export</th>
                  <th className="p-3">Devoir / Évaluation</th>
                  <th className="p-3 w-40">Discipline / Matière</th>
                  <th className="p-3 w-28 text-center">Exercices</th>
                  <th className="p-3 w-24 text-center">Barème Total</th>
                  <th className="p-3 w-32">Date de création</th>
                  <th className="p-3 w-44 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ibm-gray-15">
                {filteredDevoirs.map((dev) => {
                  const totalPts = dev.data?.exercices?.reduce((acc, ex) => {
                    const p = parseFloat(String(ex.points));
                    return acc + (isNaN(p) ? 0 : p);
                  }, 0) || 0;
                  const isSelected = exportSelectionMap[dev.id] || false;

                  return (
                    <tr 
                      key={dev.id}
                      onClick={() => onOpenDevoir(dev.id)}
                      className="hover:bg-ibm-gray-10/40 transition-colors cursor-pointer group"
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            setExportSelectionMap(prev => ({ ...prev, [dev.id]: e.target.checked }));
                          }}
                          className="accent-ibm-blue w-3.5 h-3.5 cursor-pointer"
                          title="Cocher pour export"
                        />
                      </td>

                      {/* Name / Rename Inline */}
                      <td className="p-3 font-sans">
                        {renamingDevoirId === dev.id ? (
                          <div 
                            className="flex items-center gap-1 border border-ibm-blue bg-white rounded-sm p-0.5 max-w-md"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              value={renamingNameValue}
                              onChange={(e) => setRenamingNameValue(e.target.value)}
                              className="bg-transparent text-xs font-sans text-ibm-gray-100 w-full focus:outline-none px-1"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveRename(dev.id);
                                if (e.key === "Escape") setRenamingDevoirId(null);
                              }}
                            />
                            <button 
                              onClick={(e) => handleSaveRename(dev.id, e)}
                              className="p-0.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-sm border border-green-20 flex-shrink-0"
                            >
                              <Check size={11} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setRenamingDevoirId(null); }}
                              className="p-0.5 bg-white hover:bg-ibm-gray-10 text-ibm-gray-85 rounded-sm border border-ibm-gray-20 flex-shrink-0"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Folder size={12} className="text-ibm-blue shrink-0" />
                            <span 
                              className="font-bold text-ibm-gray-100 group-hover:text-ibm-blue transition-colors line-clamp-1"
                              title="Cliquer pour corriger / Double-cliquer pour renommer"
                              onDoubleClick={(e) => startRename(dev, e)}
                            >
                              {dev.name}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Technology Selection */}
                      <td className="p-3 font-mono text-xs" onClick={(e) => e.stopPropagation()}>
                        {editingTechDevoirId === dev.id ? (
                          <select
                            value={dev.tech}
                            onChange={(e) => handleSaveTech(dev.id, e.target.value, e)}
                            className="bg-white border border-ibm-gray-20 text-ibm-gray-100 px-1 py-0.5 rounded-sm outline-none focus:border-ibm-blue font-bold font-mono text-[10px]"
                            autoFocus
                          >
                            <option value="Mathématiques">Mathématiques</option>
                            <option value="Sciences">Sciences</option>
                            <option value="Physique">Physique</option>
                            <option value="Informatique">Informatique</option>
                            <option value="Divers">Divers</option>
                          </select>
                        ) : (
                          <span 
                            onClick={(e) => startEditTech(dev, e)}
                            className="text-[9px] uppercase font-bold font-mono bg-ibm-gray-10 hover:bg-ibm-gray-20 text-ibm-gray-85 px-2 py-0.5 rounded-xs transition-colors cursor-pointer"
                            title="Changer de discipline"
                          >
                            {dev.tech || "Sciences"}
                          </span>
                        )}
                      </td>

                      {/* Exercises Count */}
                      <td className="p-3 text-center text-ibm-gray-100 font-mono font-semibold">
                        {dev.data?.exercices?.length || 0} ex.
                      </td>

                      {/* Total Points */}
                      <td className="p-3 text-center text-ibm-blue font-mono font-bold">
                        {totalPts} pts
                      </td>

                      {/* Created At Date */}
                      <td className="p-3 text-ibm-gray-80 font-mono text-[11px]">
                        {dev.createdAt}
                      </td>

                      {/* Actions Buttons Column */}
                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5 select-none">
                          <button
                            onClick={() => onOpenDevoir(dev.id)}
                            className="px-2 py-1 text-[10px] bg-ibm-blue/10 hover:bg-ibm-blue hover:text-white text-ibm-blue font-semibold uppercase tracking-wider font-mono rounded-xs transition-colors shrink-0"
                            title="Ouvrir le correcteur de devoirs"
                          >
                            Corriger
                          </button>
                          
                          <button
                            onClick={(e) => startRename(dev, e)}
                            className="p-1 hover:text-ibm-blue hover:bg-ibm-gray-10 rounded-xs transition-colors text-ibm-gray-75"
                            title="Renommer l'évaluation"
                          >
                            <Edit size={12} />
                          </button>

                          <button
                            onClick={(e) => openCodeEditor(dev, e)}
                            className="p-1 hover:text-ibm-blue hover:bg-ibm-gray-10 rounded-xs transition-colors text-ibm-gray-75"
                            title="Modifier le JSON brut"
                          >
                            <FileCode size={12} />
                          </button>

                          <button
                            onClick={(e) => handleDeleteDevoir(dev.id, e)}
                            className="p-1 hover:text-red-650 hover:bg-red-50 rounded-xs transition-colors text-ibm-gray-75"
                            title="Supprimer le devoir"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
