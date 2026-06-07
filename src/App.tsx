import React, { useState, useRef, useEffect } from "react";
import { initialData } from "./data";
import { ExamData, Settings, ColKey, Exercise, Question, Devoir } from "./types";
import { GuideModal } from "./components/GuideModal";
import { DashboardView } from "./components/DashboardView";
import { ImportModal } from "./components/ImportModal";
import { EditableMath } from "./components/EditableMath";
import { Printer, Upload, Download, BookOpen, Settings2, FileJson, ArrowUp, ArrowDown, ChevronLeft, Menu, Trash2, Edit, Save, Plus, PlusCircle, Check, Search, Calendar, Folder, FileCode, CheckSquare, Square, ChevronRight, RefreshCw, X } from "lucide-react";

export default function App() {
  const [devoirs, setDevoirs] = useState<Devoir[]>([]);
  const [selectedDevoirId, setSelectedDevoirId] = useState<string | null>(null);
  const [data, setData] = useState<ExamData>(initialData);
  const [jsonText, setJsonText] = useState(JSON.stringify(initialData, null, 2));
  const [jsonError, setJsonError] = useState("");
  const [gridStyle, setGridStyle] = useState<"classic" | "minimalist" | "editorial" | "boxed">("classic");

  // Advanced search, sorting & indexing states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTechFilter, setSelectedTechFilter] = useState("Tous");

  // Custom inline metadata modification triggers
  const [editingCodeDevoirId, setEditingCodeDevoirId] = useState<string | null>(null);
  const [rawCodeText, setRawCodeText] = useState("");
  const [codeError, setCodeError] = useState("");

  // Selection mapping for batch imports/exports
  const [exportSelectionMap, setExportSelectionMap] = useState<Record<string, boolean>>({});
  const [isExportBatchModalOpen, setIsExportBatchModalOpen] = useState(false);

  // Direct editing states on Devoir cards
  const [renamingDevoirId, setRenamingDevoirId] = useState<string | null>(null);
  const [renamingNameValue, setRenamingNameValue] = useState("");
  const [editingTechDevoirId, setEditingTechDevoirId] = useState<string | null>(null);

  // Advanced LocalStorage synchronization
  const saveDevoirs = (newDevoirs: Devoir[]) => {
    setDevoirs(newDevoirs);
    localStorage.setItem("aide_correcteur_devoirs", JSON.stringify(newDevoirs));
  };

  const [colors, setColors] = useState({
    accent: "#0f62fe",
    head: "#161616",
    headBg: "#f4f4f4",
    zebra: "#f4f4f4",
    zebraOn: true,
  });

  const [fitScale, setFitScale] = useState(1);
  const [isFitted, setIsFitted] = useState(false);
  const [scaleStatus, setScaleStatus] = useState("");

  const [settings, setSettings] = useState<Settings>({
    show: { q: true, b: true, tech: true, ans: true },
    cols: ["q", "b", "tech", "ans"],
    fuse: false,
    editMode: false,
    typography: {
      density: "confort",
      docFs: 13,
      baremeFs: 13,
      rowPad: 8,
      exoGap: 30,
      pageMargin: 12,
      introPad: 9,
      compact: false,
    },
    orientation: "landscape",
  });

  const PRESETS = {
    terracotta: { accent: "#7a2b1d", head: "#23303a", headBg: "#eaeae3", zebra: "#f3efe7" },
    encre:      { accent: "#1f3a5f", head: "#1c2a38", headBg: "#e6eaef", zebra: "#eef1f5" },
    foret:      { accent: "#2f6b40", head: "#22372a", headBg: "#e6ece4", zebra: "#eef3ea" },
    prune:      { accent: "#6b2150", head: "#2e2030", headBg: "#ece4ea", zebra: "#f4eef2" },
    sobre:      { accent: "#161616", head: "#161616", headBg: "#f4f4f4", zebra: "#f4f4f4" }
  };

  const applyPreset = (presetName: keyof typeof PRESETS) => {
    setColors({
      ...PRESETS[presetName],
      zebraOn: true
    });
  };

  const applyDensity = (densityName: "confort" | "compact" | "dense" | "ultra") => {
    const dMap = {
      confort: { fs: 13, b: 13, pad: 8, gap: 30, margin: 12, compact: false, intro: 9 },
      compact: { fs: 11.5, b: 12, pad: 5, gap: 14, margin: 9, compact: true, intro: 6 },
      dense:   { fs: 10.5, b: 11, pad: 3, gap: 8,  margin: 7, compact: true, intro: 5 },
      ultra:   { fs: 9.5,  b: 10, pad: 2, gap: 4,  margin: 5, compact: true, intro: 4 }
    };
    const values = dMap[densityName];
    setSettings(prev => ({
      ...prev,
      typography: {
        ...prev.typography,
        density: densityName,
        docFs: values.fs,
        baremeFs: values.b,
        rowPad: values.pad,
        exoGap: values.gap,
        pageMargin: values.margin,
        introPad: values.intro,
        compact: values.compact
      }
    }));
    setIsFitted(false);
  };

  const autoFit = (targetPages: number) => {
    // Force fusion to true for optimal layout scale
    setSettings(prev => ({
      ...prev,
      fuse: true,
      typography: {
        ...prev.typography,
        density: targetPages === 1 ? "ultra" : "dense",
        docFs: targetPages === 1 ? 9.5 : 10.5,
        baremeFs: targetPages === 1 ? 10 : 11,
        rowPad: targetPages === 1 ? 2 : 3,
        exoGap: targetPages === 1 ? 4 : 8,
        pageMargin: targetPages === 1 ? 5 : 7,
        introPad: targetPages === 1 ? 4 : 5,
        compact: true
      }
    }));

    setIsFitted(true);
    setScaleStatus("Calcul de l'ajustement auto...");

    setTimeout(() => {
      const sheet = document.querySelector(".sheet-container") as HTMLElement;
      if (!sheet) {
        setScaleStatus("Aperçu introuvable");
        return;
      }

      // Usable Height
      const landscape = settings.orientation === "landscape";
      const pageH_mm = landscape ? 210 : 297;
      const pageW_mm = landscape ? 297 : 210;
      const margin_mm = settings.typography.pageMargin || 10;
      
      const px = (mm: number) => (mm * 96) / 25.4;
      
      const usableWidth = px(pageW_mm) - 2 * px(margin_mm);
      const usableHeight = (px(pageH_mm) - 2 * px(margin_mm)) * targetPages;

      const natH = sheet.scrollHeight;
      const natW = sheet.scrollWidth || sheet.offsetWidth;

      let scale = Math.min(usableWidth / natW, usableHeight / natH);
      scale = Math.min(1, scale);
      const safety = targetPages === 1 ? 0.97 : 0.90;
      scale = Math.max(0.4, scale * safety);

      setFitScale(parseFloat(scale.toFixed(4)));
      setScaleStatus(`Ajusté sur ${targetPages} page(s) · échelle ${Math.round(scale * 100)}%`);
    }, 150);
  };

  const resetAllStyles = () => {
    setGridStyle("classic");
    setColors({
      accent: "#0f62fe",
      head: "#161616",
      headBg: "#f4f4f4",
      zebra: "#f4f4f4",
      zebraOn: true,
    });
    setSettings(prev => ({
      ...prev,
      fuse: false,
      typography: {
        density: "confort",
        docFs: 13,
        baremeFs: 13,
        rowPad: 8,
        exoGap: 30,
        pageMargin: 12,
        introPad: 9,
        compact: false,
      }
    }));
    setIsFitted(false);
    setScaleStatus("");
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"json" | "appearance">("json");
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseDebounceRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (parseDebounceRef.current) {
        clearTimeout(parseDebounceRef.current);
      }
    };
  }, []);

  // Initialize and load list of devoirs on mount
  useEffect(() => {
    const saved = localStorage.getItem("aide_correcteur_devoirs");
    let currentDevoirsList: Devoir[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          currentDevoirsList = parsed;
        }
      } catch (e) {
        console.error("Failed to parse devoirs", e);
      }
    }
    
    if (currentDevoirsList.length === 0) {
      const defaultDev: Devoir = {
        id: "dev_default_bac_2026",
        name: "Baccalauréat National 2026",
        tech: "Mathématiques",
        createdAt: new Date().toLocaleDateString('fr-FR'),
        data: initialData
      };
      currentDevoirsList = [defaultDev];
      localStorage.setItem("aide_correcteur_devoirs", JSON.stringify([defaultDev]));
    }
    
    setDevoirs(currentDevoirsList);

    // Mark all devoirs checked by default for collective export selection
    const defaultSel: Record<string, boolean> = {};
    currentDevoirsList.forEach(d => {
      defaultSel[d.id] = true;
    });
    setExportSelectionMap(defaultSel);
  }, []);

  // Parse JSON manually
  const parseJson = (text: string) => {
    setJsonText(text);
    if (parseDebounceRef.current) {
      clearTimeout(parseDebounceRef.current);
    }
    parseDebounceRef.current = setTimeout(() => {
      try {
        const parsed = JSON.parse(text);
        // Fallback checks for robust structure support
        if (!parsed.exercices) throw new Error("Clé 'exercices' manquante");
        
        setData(parsed);
        setJsonError("");

        // Dynamically save back to homework entry
        if (selectedDevoirId) {
          const updated = devoirs.map(d => {
            if (d.id === selectedDevoirId) {
              return {
                ...d,
                data: parsed,
                name: parsed.examen || d.name
              };
            }
            return d;
          });
          saveDevoirs(updated);
        }
      } catch (e: any) {
        setJsonError("En cours de saisie... " + e.message);
      }
    }, 400);
  };

  // Sync state back to JSON
  const syncJsonFromState = (newData: ExamData) => {
    setData(newData);
    setJsonText(JSON.stringify(newData, null, 2));
    setJsonError("");

    // Automatically update name and sync back to devoirs list
    if (selectedDevoirId) {
      const updated = devoirs.map(d => {
        if (d.id === selectedDevoirId) {
          return {
            ...d,
            data: newData,
            name: newData.examen || d.name
          };
        }
        return d;
      });
      saveDevoirs(updated);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonText], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${data.examen ? data.examen.replace(/[^\w]+/g, "_").slice(0, 40) : "grille"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => parseJson(r.result as string);
    r.readAsText(file);
  };

  // --- ACTIONS DU TABLEAU DE BORD ---
  const handleCreateDevoir = () => {
    const defaultExamData: ExamData = {
      examen: "Sujet d'Évaluation de Classe",
      matiere: "Sciences Physiques / Mathématiques",
      session: "Contrôle Continu N°1",
      exercices: [
        {
          titre: "Exercice I - Analyse de cas",
          points: 5,
          intro: "Cette partie évalue la modélisation et la résolution de cas théoriques.",
          questions: [
            {
              q: "1.a",
              b: "1",
              tech: "Détailler l'hypothèse de base de l'équation.",
              ans: "Modèle vérifié ✓"
            }
          ]
        }
      ],
      conseils: {
        titre: "Remarques & conseils de correction",
        blocs: [
          {
            t: "Barème partiel",
            c: "Accorder la moitié des points pour une mise en équation convenable."
          }
        ],
        erreurs: ["Erreur de calcul sur le coefficient multiplicateur."],
        strategie: "Vérifier la forme de la réponse avant d'évaluer le calcul."
      }
    };

    const newDev: Devoir = {
      id: `dev_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: "Nouveau Devoir Examen",
      tech: "Sciences",
      createdAt: new Date().toLocaleDateString('fr-FR'),
      data: defaultExamData
    };

    const updated = [newDev, ...devoirs];
    saveDevoirs(updated);
    setExportSelectionMap(prev => ({ ...prev, [newDev.id]: true }));
  };

  const resolveImportedData = (parsed: any): Devoir[] => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR');
    
    if (Array.isArray(parsed)) {
      return parsed.map((item, idx) => {
        if (item && item.data && Array.isArray(item.data.exercices)) {
          return {
            id: item.id || `dev_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 5)}`,
            name: item.name || item.data.examen || `Devoir ${idx + 1}`,
            tech: item.tech || "Sciences",
            createdAt: item.createdAt || dateStr,
            data: item.data
          };
        }
        if (item && Array.isArray(item.exercices)) {
          return {
            id: `dev_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 5)}`,
            name: item.examen || `Devoir ${idx + 1}`,
            tech: "Sciences",
            createdAt: dateStr,
            data: item
          };
        }
        return null;
      }).filter(Boolean) as Devoir[];
    } else if (parsed && typeof parsed === 'object') {
      if (parsed.data && Array.isArray(parsed.data.exercices)) {
        return [{
          id: parsed.id || `dev_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name: parsed.name || parsed.data.examen || "Devoir importé",
          tech: parsed.tech || "Sciences",
          createdAt: parsed.createdAt || dateStr,
          data: parsed.data
        }];
      }
      if (Array.isArray(parsed.exercices)) {
        return [{
          id: `dev_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name: parsed.examen || "Devoir importé",
          tech: "Sciences",
          createdAt: dateStr,
          data: parsed
        }];
      }
    }
    return [];
  };

  const handleImportedData = (parsed: any) => {
    const resolved = resolveImportedData(parsed);
    if (resolved.length === 0) {
      alert("Format du fichier JSON non reconnu pour l'import.");
      return;
    }
    
    const updated = [...resolved, ...devoirs];
    saveDevoirs(updated);
    
    const newSel = { ...exportSelectionMap };
    resolved.forEach(d => {
      newSel[d.id] = true;
    });
    setExportSelectionMap(newSel);
    
    alert(`${resolved.length} devoir(s) importé(s) avec succès !`);
  };

  const handleOpenDevoir = (id: string) => {
    const dev = devoirs.find(d => d.id === id);
    if (dev) {
      setSelectedDevoirId(id);
      setData(dev.data);
      setJsonText(JSON.stringify(dev.data, null, 2));
      setJsonError("");
    }
  };

  const handleDeleteDevoir = (id: string) => {
    if (window.confirm("Voulez-vous vraiment supprimer ce devoir ?")) {
      const updated = devoirs.filter(d => d.id !== id);
      saveDevoirs(updated);
      if (selectedDevoirId === id) {
        setSelectedDevoirId(null);
      }
    }
  };

  const startRename = (dev: Devoir, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setRenamingDevoirId(dev.id);
    setRenamingNameValue(dev.name);
  };

  const handleSaveRename = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!renamingNameValue.trim()) {
      alert("Le nom du devoir ne peut pas être vide.");
      return;
    }
    const updated = devoirs.map(d => {
      if (d.id === id) {
        return { ...d, name: renamingNameValue.trim() };
      }
      return d;
    });
    saveDevoirs(updated);
    setRenamingDevoirId(null);
  };

  const startEditTech = (dev: Devoir, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingTechDevoirId(dev.id);
  };

  const handleSaveTech = (id: string, techValue: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = devoirs.map(d => {
      if (d.id === id) {
        return { ...d, tech: techValue };
      }
      return d;
    });
    saveDevoirs(updated);
    setEditingTechDevoirId(null);
  };

  const openCodeEditor = (devoir: Devoir) => {
    setEditingCodeDevoirId(devoir.id);
    setRawCodeText(JSON.stringify(devoir.data, null, 2));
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
      
      if (selectedDevoirId === editingCodeDevoirId) {
        setData(parsedData);
        setJsonText(rawCodeText);
      }
      
      setEditingCodeDevoirId(null);
    } catch (err: any) {
      setCodeError("Code JSON invalide : " + err.message);
    }
  };

  const handleBatchExport = () => {
    const selectedDevoirs = devoirs.filter(d => exportSelectionMap[d.id]);
    if (selectedDevoirs.length === 0) {
      alert("Veuillez sélectionner au moins un devoir à exporter.");
      return;
    }
    
    const blob = new Blob([JSON.stringify(selectedDevoirs, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `collection_devoirs_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setIsExportBatchModalOpen(false);
  };

  const totalPoints = data.exercices?.reduce((acc, ex) => {
    const p = parseFloat(String(ex.points));
    return acc + (isNaN(p) ? 0 : p);
  }, 0) || 0;

  // -- Exercise Mutators --
  const updateMeta = (key: keyof ExamData, value: string) => {
    syncJsonFromState({ ...data, [key]: value });
  };

  const updateExo = (exIndex: number, key: keyof Exercise, value: any) => {
    const newEx = [...data.exercices];
    newEx[exIndex] = { ...newEx[exIndex], [key]: value };
    syncJsonFromState({ ...data, exercices: newEx });
  };

  const updateQuestion = (exIndex: number, qIndex: number, key: keyof Question, value: string) => {
    const newEx = [...data.exercices];
    const newQ = [...newEx[exIndex].questions];
    newQ[qIndex] = { ...newQ[qIndex], [key]: value };
    newEx[exIndex].questions = newQ;
    syncJsonFromState({ ...data, exercices: newEx });
  };

  const moveExo = (index: number, dir: number) => {
    const target = index + dir;
    if (target < 0 || target >= data.exercices.length) return;
    const newEx = [...data.exercices];
    const temp = newEx[index];
    newEx[index] = newEx[target];
    newEx[target] = temp;
    syncJsonFromState({ ...data, exercices: newEx });
  };

  // Rendering Col Settings
  const COL_META = {
    q: "Q.",
    b: "Barème",
    tech: "Technique & calcul",
    ans: "Réponse / résultat",
  };

  // Grid style helpers to support high-end customizable design options
  const getTableClass = () => {
    switch (gridStyle) {
      case "minimalist":
        return "w-full border-collapse border-b border-ibm-gray-20 text-left";
      case "editorial":
        return "w-full border-collapse text-left border-t-2 border-b-2 border-ibm-gray-90";
      case "boxed":
        return "w-full border-collapse text-left border border-ibm-gray-20/60 rounded-sm overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]";
      case "classic":
      default:
        return "w-full border-collapse border border-ibm-gray-20 text-left";
    }
  };

  const getHeaderTrStyle = () => {
    switch (gridStyle) {
      case "minimalist":
        return { borderBottom: `2.5px solid ${colors.head}`, backgroundColor: "transparent" };
      case "editorial":
        return { borderBottom: `2.5px double ${colors.head}`, backgroundColor: "transparent" };
      case "boxed":
        return { backgroundColor: colors.headBg, borderBottom: `1px solid ${colors.head}20` };
      case "classic":
      default:
        return { backgroundColor: colors.headBg };
    }
  };

  const getThClass = (c: ColKey, isLast: boolean) => {
    const base = "p-2.5 font-mono text-[10px] uppercase tracking-wider font-semibold";
    switch (gridStyle) {
      case "minimalist":
      case "editorial":
        return `${base} border-b border-ibm-gray-20 pb-2`;
      case "boxed":
        return `${base} ${!isLast ? 'border-r border-ibm-gray-20/20' : ''}`;
      case "classic":
      default:
        return `${base} border-b border-ibm-gray-20 ${!isLast ? 'border-r border-ibm-gray-20' : ''}`;
    }
  };

  const getTdClass = (c: ColKey, isLast: boolean) => {
    const baseAlignment = c === 'q' ? 'font-mono font-medium w-16' : c === 'b' ? 'font-mono font-medium text-center w-14' : '';
    const base = `align-top ${baseAlignment}`;
    
    switch (gridStyle) {
      case "minimalist":
        return `${base} border-b border-ibm-gray-20/40`;
      case "editorial":
        return `${base} border-b border-dotted border-ibm-gray-20`;
      case "boxed":
        return `${base} ${!isLast ? 'border-r border-ibm-gray-20/20' : ''} border-b border-ibm-gray-100/10`;
      case "classic":
      default:
        return `${base} border-b border-ibm-gray-20 ${!isLast ? 'border-r border-ibm-gray-20' : ''}`;
    }
  };

  return (
    <div className="min-h-screen bg-ibm-gray-10 font-sans text-ibm-gray-90">
      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
      <ImportModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} onImport={(parsed, raw) => { setData(parsed); setJsonText(raw); setJsonError(""); }} currentJsonText={jsonText} />
      
      {/* Print styles block dynamically driven by settings */}
      <style>{`
        @media print {
          @page { size: ${settings.orientation}; margin: ${settings.typography.pageMargin}mm; }
        }
      `}</style>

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
          {/* --- HEADER --- */}
          <header className="bg-white border-b border-ibm-gray-20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedDevoirId(null)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-ibm-gray-20 text-ibm-gray-100 hover:bg-ibm-gray-10 rounded-sm text-xs font-mono font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer shadow-xs active:scale-97 select-none"
                title="Retour au Tableau de Bord principal"
              >
                <ChevronLeft size={14} />
                <span>Tableau de Bord</span>
              </button>
              
              <div className="h-5 w-[1px] bg-ibm-gray-20" />
              
              <div className="flex flex-col">
                <h1 className="text-sm font-semibold m-0 leading-none flex items-center gap-1.5">
                  <span className="text-ibm-gray-100">Correcteur de Devoirs</span>
                  <span className="text-ibm-gray-30 text-xs font-mono">/</span>
                  <span dir="rtl" className="font-sans text-xs text-ibm-blue font-medium leading-none">مساعد تصحيح الفروض</span>
                </h1>
              </div>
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

          <button onClick={() => setIsGuideOpen(true)} className="px-3 py-1.5 text-sm font-medium border border-ibm-gray-20 text-ibm-gray-80 hover:bg-ibm-gray-10 rounded-sm transition-colors">
            Guide
          </button>
          
          <button onClick={() => setIsImportOpen(true)} className="px-3 py-1.5 text-sm font-medium border border-ibm-gray-20 text-ibm-gray-80 hover:bg-ibm-gray-10 rounded-sm transition-colors">
            Importer / Coller
          </button>
          
          <button onClick={handleDownload} className="px-3 py-1.5 text-sm font-medium border border-ibm-gray-20 text-ibm-gray-80 hover:bg-ibm-gray-10 rounded-sm transition-colors">
            Exporter
          </button>
          
          <button onClick={() => window.print()} className="px-4 py-1.5 text-sm font-medium bg-ibm-blue text-white rounded-sm hover:bg-blue-700 transition-colors">
            Imprimer
          </button>
        </div>
      </header>

      <div className="flex max-w-[1600px] mx-auto p-4 gap-6 items-start transition-all relative">
        {/* --- SIDEBAR --- */}
        <aside className={`no-print flex-shrink-0 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-96' : 'w-0 opacity-0 overflow-hidden'}`}>
          <div className="bg-white border border-ibm-gray-20 rounded-sm shadow-sm sticky top-24 max-h-[calc(100vh-120px)] flex flex-col">
            <div className="flex items-center border-b border-ibm-gray-20 bg-ibm-gray-10/50">
              <button 
                className={`flex-1 py-3 text-xs uppercase tracking-wider font-mono font-semibold transition-colors ${activeTab === 'json' ? 'text-ibm-blue border-b-2 border-ibm-blue' : 'text-ibm-gray-80 hover:text-ibm-gray-100'}`}
                onClick={() => setActiveTab('json')}
              >
                <FileJson size={14} className="inline mr-1.5 mb-0.5" /> Contenu
              </button>
              <button 
                className={`flex-1 py-3 text-xs uppercase tracking-wider font-mono font-semibold transition-colors ${activeTab === 'appearance' ? 'text-ibm-blue border-b-2 border-ibm-blue' : 'text-ibm-gray-80 hover:text-ibm-gray-100'}`}
                onClick={() => setActiveTab('appearance')}
              >
                <Settings2 size={14} className="inline mr-1.5 mb-0.5" /> Apparence
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {activeTab === "json" ? (
                <div className="space-y-4 flex flex-col h-full">
                  <div className="flex-1">
                    <textarea 
                      className="w-full h-[550px] p-3 font-mono text-xs bg-ibm-gray-10 border border-ibm-gray-20 outline-none focus:border-ibm-blue rounded-sm resize-y"
                      value={jsonText}
                      onChange={(e) => parseJson(e.target.value)}
                      spellCheck={false}
                    />
                  </div>
                  {jsonError ? (
                    <div className="p-2 text-xs text-red-600 bg-red-50 border border-red-200">
                      {jsonError}
                    </div>
                  ) : (
                    <div className="p-2 text-xs text-green-700 bg-green-50 border border-green-200 flex items-center justify-between">
                      <span>JSON valide</span>
                      <span className="font-mono">{data.exercices.length} exo(s)</span>
                    </div>
                  )}

                  {/* Ordering Controls */}
                  <div className="bg-ibm-gray-10 border border-ibm-gray-20 p-3 rounded-sm space-y-2">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 mb-2 font-semibold">Ordre des exercices</h3>
                    {data.exercices.map((ex, i) => (
                      <div key={i} className="flex items-center gap-2 bg-white border border-ibm-gray-20 px-2 py-1.5 rounded-sm shadow-sm text-sm">
                        <div className="flex-1 truncate">{ex.titre || `Exercice ${i+1}`}</div>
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
                  {/* Column Visibility */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-2">Colonnes à afficher</h3>
                    {settings.cols.map(c => (
                      <label key={c} className="flex items-center justify-between cursor-pointer py-1 hover:bg-ibm-gray-10/50 px-1 rounded-sm">
                        <span className="text-ibm-gray-90 font-medium">{COL_META[c]}</span>
                        <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={settings.show[c]} onChange={e => setSettings({...settings, show: { ...settings.show, [c]: e.target.checked }})} />
                      </label>
                    ))}
                  </div>

                  {/* Predefined Themes */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-2">Thèmes prédéfinis</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => applyPreset("terracotta")} className="px-3 py-1.5 bg-[#eaeae3] border-l-4 border-l-[#7a2b1d] text-xs font-semibold hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90">Terracotta</button>
                      <button onClick={() => applyPreset("encre")} className="px-3 py-1.5 bg-[#e6eaef] border-l-4 border-l-[#1f3a5f] text-xs font-semibold hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90">Encre & Ardoise</button>
                      <button onClick={() => applyPreset("foret")} className="px-3 py-1.5 bg-[#e6ece4] border-l-4 border-l-[#2f6b40] text-xs font-semibold hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90">Forêt</button>
                      <button onClick={() => applyPreset("prune")} className="px-3 py-1.5 bg-[#ece4ea] border-l-4 border-l-[#6b2150] text-xs font-semibold hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90">Prune</button>
                      <button onClick={() => applyPreset("sobre")} className="px-3 py-1.5 bg-ibm-gray-10 border-l-4 border-l-ibm-gray-90 text-xs font-semibold hover:bg-white border hover:border-ibm-gray-20 text-ibm-gray-90">Sobre N&B</button>
                      <button onClick={resetAllStyles} className="col-span-1 px-3 py-1.5 bg-white border border-ibm-gray-20 text-xs font-semibold hover:bg-ibm-gray-10 text-ibm-gray-100">Réinitialiser</button>
                    </div>
                  </div>

                  {/* Design de la Grille */}
                  <div className="space-y-3 bg-ibm-gray-10/50 p-3 rounded-sm border border-ibm-gray-20">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-1.5">Design de la Grille</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setGridStyle("classic")} 
                        className={`px-2.5 py-1.5 rounded-sm text-xs font-mono font-medium border uppercase tracking-tight transition-all text-center ${gridStyle === "classic" ? "bg-ibm-blue text-white border-ibm-blue shadow-sm" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"}`}
                      >
                        Classique
                      </button>
                      <button 
                        onClick={() => setGridStyle("minimalist")} 
                        className={`px-2.5 py-1.5 rounded-sm text-xs font-mono font-medium border uppercase tracking-tight transition-all text-center ${gridStyle === "minimalist" ? "bg-ibm-blue text-white border-ibm-blue shadow-sm" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"}`}
                      >
                        Épuré (S.V.)
                      </button>
                      <button 
                        onClick={() => setGridStyle("editorial")} 
                        className={`px-2.5 py-1.5 rounded-sm text-xs font-mono font-medium border uppercase tracking-tight transition-all text-center ${gridStyle === "editorial" ? "bg-ibm-blue text-white border-ibm-blue shadow-sm" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"}`}
                      >
                        Éditorial
                      </button>
                      <button 
                        onClick={() => setGridStyle("boxed")} 
                        className={`px-2.5 py-1.5 rounded-sm text-xs font-mono font-medium border uppercase tracking-tight transition-all text-center ${gridStyle === "boxed" ? "bg-ibm-blue text-white border-ibm-blue shadow-sm" : "bg-white text-ibm-gray-90 border-ibm-gray-20 hover:bg-ibm-gray-10"}`}
                      >
                        Compartiment
                      </button>
                    </div>
                  </div>

                  {/* Personalization Colors */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-2">Couleurs personnalisées</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Barème & Points</span>
                        <input type="color" className="w-8 h-6 border cursor-pointer border-ibm-gray-20 rounded-sm outline-none" value={colors.accent} onChange={e => setColors({...colors, accent: e.target.value})} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Titres d'exercice</span>
                        <input type="color" className="w-8 h-6 border cursor-pointer border-ibm-gray-20 rounded-sm outline-none" value={colors.head} onChange={e => setColors({...colors, head: e.target.value})} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Fond des entêtes</span>
                        <input type="color" className="w-8 h-6 border cursor-pointer border-ibm-gray-20 rounded-sm outline-none" value={colors.headBg} onChange={e => setColors({...colors, headBg: e.target.value})} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Lignes alternées (zebra)</span>
                        <input type="color" className="w-8 h-6 border cursor-pointer border-ibm-gray-20 rounded-sm outline-none" value={colors.zebra} onChange={e => setColors({...colors, zebra: e.target.value})} />
                      </div>
                      <label className="flex items-center justify-between cursor-pointer py-1">
                        <span className="text-xs">Activer les bandes alternées</span>
                        <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={colors.zebraOn} onChange={e => setColors({...colors, zebraOn: e.target.checked})} />
                      </label>
                    </div>
                  </div>

                  {/* Densities & Typography */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-80 font-semibold border-b border-ibm-gray-20 pb-2">Densité & Typographie</h3>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-xs text-ibm-gray-80">Densité globale</label>
                        <select 
                          className="w-full text-xs font-mono border border-ibm-gray-20 bg-white px-2 py-1.5 rounded-sm outline-none" 
                          value={settings.typography.density}
                          onChange={e => applyDensity(e.target.value as any)}
                        >
                          <option value="confort">Confort</option>
                          <option value="compact">Compact (gain-place)</option>
                          <option value="dense">Dense</option>
                          <option value="ultra">Ultra-dense</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-ibm-gray-85">Taille police tableau</span>
                          <span className="font-mono text-ibm-blue font-semibold">{settings.typography.docFs}px</span>
                        </div>
                        <input type="range" className="w-full accent-ibm-blue" min="10" max="16" step="0.5" value={settings.typography.docFs} onChange={e => setSettings({...settings, typography: {...settings.typography, docFs: parseFloat(e.target.value)}})} />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-ibm-gray-85">Taille police barème</span>
                          <span className="font-mono text-ibm-blue font-semibold">{settings.typography.baremeFs}px</span>
                        </div>
                        <input type="range" className="w-full accent-ibm-blue" min="10" max="18" step="0.5" value={settings.typography.baremeFs} onChange={e => setSettings({...settings, typography: {...settings.typography, baremeFs: parseFloat(e.target.value)}})} />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-ibm-gray-85">Hauteur de ligne (padding)</span>
                          <span className="font-mono text-ibm-blue font-semibold">{settings.typography.rowPad}px</span>
                        </div>
                        <input type="range" className="w-full accent-ibm-blue" min="4" max="14" step="1" value={settings.typography.rowPad} onChange={e => setSettings({...settings, typography: {...settings.typography, rowPad: parseInt(e.target.value)}})} />
                      </div>
                    </div>
                  </div>

                  {/* Layout and Auto-Ajustement */}
                  <div className="space-y-3 bg-ibm-gray-10 p-3 rounded-sm border border-ibm-gray-20">
                    <h3 className="text-xs uppercase tracking-wider font-mono text-ibm-gray-100 font-semibold border-b border-ibm-gray-20 pb-2">Mise en page · impression</h3>
                    <label className="flex items-center justify-between cursor-pointer py-1">
                      <span className="font-medium">Fusionner les tableaux</span>
                      <input type="checkbox" className="accent-ibm-blue w-4 h-4" checked={settings.fuse} onChange={e => setSettings({...settings, fuse: e.target.checked})} />
                    </label>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Marge impression (mm)</span>
                        <span className="font-mono text-ibm-blue font-semibold">{settings.typography.pageMargin}mm</span>
                      </div>
                      <input type="range" className="w-full accent-ibm-blue" min="4" max="24" step="1" value={settings.typography.pageMargin} onChange={e => setSettings({...settings, typography: {...settings.typography, pageMargin: parseFloat(e.target.value)}})} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Espace entre exercices</span>
                        <span className="font-mono text-ibm-blue font-semibold">{settings.typography.exoGap}px</span>
                      </div>
                      <input type="range" className="w-full accent-ibm-blue" min="0" max="36" step="2" value={settings.typography.exoGap} onChange={e => setSettings({...settings, typography: {...settings.typography, exoGap: parseInt(e.target.value)}})} />
                    </div>

                    <div className="pt-3 border-t border-ibm-gray-20 space-y-2">
                      <span className="text-xs font-semibold text-ibm-gray-100 block">⤢ Ajustement automatique</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => autoFit(1)} className="px-2 py-1.5 bg-ibm-blue hover:bg-blue-700 text-white rounded-sm text-xs font-medium font-mono text-center">Sur 1 Page</button>
                        <button onClick={() => autoFit(2)} className="px-2 py-1.5 bg-ibm-gray-80 hover:bg-ibm-gray-100 text-white rounded-sm text-xs font-medium font-mono text-center">Sur 2 Pages</button>
                      </div>
                      {scaleStatus && (
                        <div className="p-2 border border-green-200 bg-green-50 text-green-800 text-xs font-mono rounded-sm leading-snug">
                          {scaleStatus}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Custom Premium Floating Sidebar Toggle */}
        <button 
          className="no-print fixed bottom-6 z-50 bg-ibm-gray-100 text-white shadow-xl px-4 py-2.5 rounded-full flex items-center justify-center gap-2 border border-ibm-gray-80 text-xs font-mono tracking-wider uppercase transition-all duration-300 ease-in-out cursor-pointer hover:bg-ibm-blue active:scale-95 select-none"
          style={{ left: isSidebarOpen ? "408px" : "24px" }}
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title={isSidebarOpen ? "Masquer le panneau de configuration" : "Afficher le panneau de configuration"}
        >
          {isSidebarOpen ? (
            <>
              <ChevronLeft size={15} />
              <span>Masquer</span>
            </>
          ) : (
            <>
              <Menu size={15} />
              <span>Panneau</span>
            </>
          )}
        </button>

        {/* --- DOCUMENT PREVIEW --- */}
        <main className="flex-1 bg-white border border-ibm-gray-20 shadow-sm min-h-[800px] relative shrink-0">

          <div className="sheet-container overflow-auto origin-top transition-transform h-auto">
            <div 
              className="p-8 pb-16 outline-none bg-white font-serif transition-colors" 
              style={{ 
                fontSize: `${settings.typography.docFs}px`,
                transform: isFitted ? `scale(${fitScale})` : "none",
                transformOrigin: "top center",
                minWidth: "720px"
              }}
            >
              {/* Header / Meta */}
              <div 
                className="pb-4 mb-6 flex flex-wrap justify-between items-end gap-4"
                style={{ borderBottom: `2px solid ${colors.head}` }}
              >
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.15em] font-medium mb-1" style={{ color: colors.accent }}>
                    <EditableMath value={data.session || ""} onChange={(v) => updateMeta("session", v)} isEditingGlobal={settings.editMode} />
                  </div>
                  <h1 className="font-serif text-2xl font-semibold m-0 tracking-tight leading-tight" style={{ color: colors.head }}>
                     <EditableMath value={data.examen || ""} onChange={(v) => updateMeta("examen", v)} isEditingGlobal={settings.editMode} />
                  </h1>
                  <div className="text-ibm-gray-80 text-sm mt-1">
                    <EditableMath value={data.matiere || ""} onChange={(v) => updateMeta("matiere", v)} isEditingGlobal={settings.editMode} />
                  </div>
                </div>
                <div className="text-right flex flex-col font-mono">
                  <span className="text-3xl font-medium m-0 leading-none" style={{ color: colors.accent }}>{totalPoints}</span>
                  <span className="text-[10px] uppercase tracking-widest text-ibm-gray-80 mt-1">Points Total</span>
                </div>
              </div>

              {/* Content (Separated or Fused) */}
              {!settings.fuse ? (
                // NORMAL MODE
                <div className="space-y-8" style={{ gap: `${settings.typography.exoGap}px` }}>
                  {data.exercices.map((ex, i) => (
                    <div key={i} className="break-inside-avoid">
                      <div 
                        className="flex px-3 py-2 justify-between items-baseline mb-2 border-l-[3px]" 
                        style={{ borderLeftColor: colors.head, backgroundColor: colors.headBg }}
                      >
                         <h3 className="font-serif text-lg font-semibold m-0" style={{ color: colors.head }}>
                           <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={settings.editMode} />
                         </h3>
                         {settings.editMode && (
                            <div className="flex gap-1 no-print">
                              <button onClick={() => moveExo(i, -1)} className="p-1 border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↑</button>
                              <button onClick={() => moveExo(i, 1)} className="p-1 border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↓</button>
                            </div>
                          )}
                         {ex.points != null && (
                           <span className="font-mono font-medium text-sm" style={{ color: colors.accent }}>
                             <EditableMath value={String(ex.points)} onChange={(v) => updateExo(i, "points", v)} isEditingGlobal={settings.editMode} /> pts
                           </span>
                         )}
                      </div>
                      
                      {ex.intro && (
                        <div className="border-l-[3px] border-l-ibm-gray-20 px-3 py-2 text-ibm-gray-80 text-[0.95em] mb-2 leading-snug" style={{ padding: `${settings.typography.introPad}px 12px`, backgroundColor: `${colors.headBg}1F` }}>
                          <EditableMath value={ex.intro} onChange={(v) => updateExo(i, "intro", v)} isEditingGlobal={settings.editMode} tagName="div" />
                        </div>
                      )}

                      <table className={getTableClass()}>
                        <thead>
                          <tr className="border-b" style={getHeaderTrStyle()}>
                            {settings.cols.filter(c => settings.show[c]).map((c, colIdx, colArr) => (
                              <th 
                                key={c} 
                                className={getThClass(c, colIdx === colArr.length - 1)} 
                                style={{ color: colors.head }}
                              >
                                {COL_META[c]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {ex.questions.map((q, j) => (
                            q.note ? (
                              <tr key={j} className="italic text-[0.9em] text-ibm-gray-80" style={{ backgroundColor: `${colors.accent}12` }}>
                                <EditableMath 
                                   tagName="td"
                                   colSpan={settings.cols.filter(c=>settings.show[c]).length} 
                                   className={`p-2 ${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border border-ibm-gray-20' : 'border-b border-ibm-gray-20/50'}`}
                                   style={{ padding: `${settings.typography.rowPad}px 8px` }}
                                   value={q.note}
                                   onChange={(v) => updateQuestion(i, j, "note", v)}
                                   isEditingGlobal={settings.editMode}
                                 />
                              </tr>
                            ) : (
                              <tr key={j} className="border-b border-ibm-gray-10/40 group transition-colors duration-150 hover:bg-ibm-gray-10/15" style={{ backgroundColor: (colors.zebraOn && j % 2 === 1) ? `${colors.zebra}2F` : "transparent" }}>
                                {settings.cols.filter(c => settings.show[c]).map((c, colIdx, colArr) => (
                                  <EditableMath
                                    key={c}
                                    tagName="td"
                                    className={getTdClass(c, colIdx === colArr.length - 1)}
                                    style={{ 
                                      padding: `${settings.typography.rowPad}px 8px`,
                                      fontSize: c === 'b' ? `${settings.typography.baremeFs}px` : undefined,
                                      color: c === 'b' ? colors.accent : c === 'q' ? colors.head : undefined
                                    }}
                                    value={q[c] || ""}
                                    onChange={(v) => updateQuestion(i, j, c, v)}
                                    isEditingGlobal={settings.editMode}
                                  />
                                ))}
                              </tr>
                            )
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              ) : (
                // FUSED MODE
                <div className={gridStyle === 'boxed' ? 'border border-ibm-gray-20/60 rounded-sm overflow-hidden shadow-sm' : gridStyle === 'classic' ? 'border border-ibm-gray-20 rounded-sm' : ''}>
                  <table className={getTableClass()}>
                    <thead>
                      <tr className="border-b" style={getHeaderTrStyle()}>
                        <th className={`w-8 ${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border-r border-ibm-gray-20' : 'border-r border-ibm-gray-20/20'}`}></th>
                        {settings.cols.filter(c => settings.show[c]).map((c, colIdx, colArr) => (
                           <th 
                             key={c} 
                             className={getThClass(c, colIdx === colArr.length - 1)} 
                             style={{ color: colors.head }}
                           >
                             {COL_META[c]}
                           </th>
                        ))}
                      </tr>
                    </thead>
                    {data.exercices.map((ex, i) => {
                      const qs = ex.questions || [];
                      const rowSpan = qs.length + (ex.intro ? 1 : 0) || 1;
                      return (
                        <tbody key={i}>
                          {ex.intro && (
                            <tr style={{ backgroundColor: `${colors.headBg}20` }}>
                              <td rowSpan={rowSpan} className={`${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border-r border-ibm-gray-20' : 'border-r border-ibm-gray-20/30'} border-l-4 align-middle text-center py-2 w-8`} style={{ borderLeftColor: colors.head, backgroundColor: colors.headBg }}>
                                 <div className="[writing-mode:vertical-rl] rotate-180 inline-block font-serif font-semibold text-xs whitespace-nowrap" style={{ color: colors.head }}>
                                    <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={settings.editMode} />
                                 </div>
                                 {ex.points && (
                                   <div className="[writing-mode:vertical-rl] rotate-180 block font-mono text-[10px] mt-2 font-medium" style={{ color: colors.accent }}>
                                      <EditableMath value={String(ex.points)} onChange={(v) => updateExo(i, "points", v)} isEditingGlobal={settings.editMode} /> pts
                                   </div>
                                 )}
                              </td>
                              <EditableMath
                                  tagName="td" 
                                  colSpan={settings.cols.filter(c=>settings.show[c]).length}
                                  className={`border-b border-ibm-gray-20/40 text-[0.9em] text-ibm-gray-80 italic opacity-85 ${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border-r border-ibm-gray-20' : ''}`}
                                  style={{ padding: `${settings.typography.rowPad}px 8px`, backgroundColor: `${colors.headBg}11` }}
                                  value={ex.intro}
                                  onChange={(v) => updateExo(i, "intro", v)}
                                  isEditingGlobal={settings.editMode}
                              />
                            </tr>
                          )}
                          {qs.map((q, j) => (
                            <tr key={j} className="border-b border-ibm-gray-20" style={{ backgroundColor: (colors.zebraOn && j % 2 === 1) ? `${colors.zebra}2F` : "transparent" }}>
                              {!ex.intro && j === 0 && (
                                 <td rowSpan={rowSpan} className={`${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border-r border-ibm-gray-20' : 'border-r border-ibm-gray-20/30'} border-l-4 align-middle text-center py-2 w-8`} style={{ borderLeftColor: colors.head, backgroundColor: colors.headBg }}>
                                  <div className="[writing-mode:vertical-rl] rotate-180 inline-block font-serif font-semibold text-xs whitespace-nowrap" style={{ color: colors.head }}>
                                     <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={settings.editMode} />
                                  </div>
                                  {ex.points && (
                                    <div className="[writing-mode:vertical-rl] rotate-180 block font-mono text-[10px] mt-2 font-medium" style={{ color: colors.accent }}>
                                       <EditableMath value={String(ex.points)} onChange={(v) => updateExo(i, "points", v)} isEditingGlobal={settings.editMode} /> pts
                                    </div>
                                  )}
                               </td>
                              )}
                              {q.note ? (
                                <EditableMath
                                  tagName="td"
                                  colSpan={settings.cols.filter(c=>settings.show[c]).length}
                                  className={`italic text-[0.9em] text-ibm-gray-80 ${gridStyle !== 'minimalist' && gridStyle !== 'editorial' ? 'border-r border-ibm-gray-20 border-b border-ibm-gray-20/40' : 'border-b border-ibm-gray-20/40'}`}
                                  style={{ padding: `${settings.typography.rowPad}px 8px`, backgroundColor: `${colors.accent}12` }}
                                  value={q.note}
                                  onChange={(v) => updateQuestion(i, j, "note", v)}
                                  isEditingGlobal={settings.editMode}
                                />
                              ) : (
                                settings.cols.filter(c => settings.show[c]).map((c, colIdx, colArr) => (
                                  <EditableMath
                                    key={c}
                                    tagName="td"
                                    className={getTdClass(c, colIdx === colArr.length - 1)}
                                    style={{ 
                                      padding: `${settings.typography.rowPad}px 8px`,
                                      fontSize: c === 'b' ? `${settings.typography.baremeFs}px` : undefined,
                                      color: c === 'b' ? colors.accent : c === 'q' ? colors.head : undefined
                                    }}
                                    value={q[c] || ""}
                                    onChange={(v) => updateQuestion(i, j, c, v)}
                                    isEditingGlobal={settings.editMode}
                                  />
                                ))
                              )}
                            </tr>
                          ))}
                        </tbody>
                      );
                    })}
                  </table>
                </div>
              )}

              {/* ADVICE SECTION */}
              {data.conseils && (
                <div 
                  className="mt-8 border border-ibm-gray-20 rounded-sm p-5 break-inside-avoid shadow-sm text-[0.95em]"
                  style={{ backgroundColor: `${colors.accent}08` }}
                >
                  <h3 className="font-serif text-lg font-semibold mb-3 border-b border-ibm-gray-20 pb-2" style={{ color: colors.head }}>
                    <EditableMath value={data.conseils.titre || "Remarques & conseils"} onChange={(v) => syncJsonFromState({...data, conseils: {...data.conseils, titre: v}})} isEditingGlobal={settings.editMode} />
                  </h3>
                  
                  {data.conseils.blocs?.map((b, i) => (
                    <div key={i} className="mb-3">
                      <strong className="mr-2" style={{ color: colors.accent }}>
                        <EditableMath value={b.t} onChange={(v) => {
                          const newBlocs = [...(data.conseils?.blocs || [])]
                          newBlocs[i] = { ...newBlocs[i], t: v }
                          syncJsonFromState({...data, conseils: {...data.conseils, blocs: newBlocs}})
                        }} isEditingGlobal={settings.editMode} />.
                      </strong>
                      <span className="text-ibm-gray-90">
                        <EditableMath value={b.c} onChange={(v) => {
                          const newBlocs = [...(data.conseils?.blocs || [])]
                          newBlocs[i] = { ...newBlocs[i], c: v }
                          syncJsonFromState({...data, conseils: {...data.conseils, blocs: newBlocs}})
                        }} isEditingGlobal={settings.editMode} />
                      </span>
                    </div>
                  ))}
                  
                  {data.conseils.erreurs && data.conseils.erreurs.length > 0 && (
                     <div className="mb-3">
                       <strong className="block mb-1" style={{ color: colors.head }}>Erreurs classiques.</strong>
                       <ul className="list-disc pl-5 space-y-1 text-ibm-gray-90">
                         {data.conseils.erreurs.map((e, i) => (
                            <li key={i}>
                               <EditableMath value={e} onChange={(v) => {
                                  const newErrs = [...(data.conseils?.erreurs || [])]
                                  newErrs[i] = v;
                                  syncJsonFromState({...data, conseils: {...data.conseils, erreurs: newErrs}})
                               }} isEditingGlobal={settings.editMode} />
                            </li>
                         ))}
                       </ul>
                     </div>
                  )}
                  
                  {data.conseils.strategie && (
                     <div className="mt-3 bg-white p-3 border border-ibm-gray-20 rounded-sm text-ibm-gray-90 text-sm">
                        <strong className="mr-2" style={{ color: colors.head }}>Stratégie chrono.</strong>
                        <EditableMath value={data.conseils.strategie} onChange={(v) => syncJsonFromState({...data, conseils: {...data.conseils, strategie: v}})} isEditingGlobal={settings.editMode} />
                     </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </>
  )}
</div>
  );
}

