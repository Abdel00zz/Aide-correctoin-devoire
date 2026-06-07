import React, { useState, useRef, useEffect } from "react";
import { X, Upload, Check, AlertTriangle, FileJson, BadgeAlert, Sparkles, HelpCircle } from "lucide-react";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (parsedData: any, rawText: string) => void;
  currentJsonText: string;
}

export function ImportModal({ isOpen, onClose, onImport, currentJsonText }: ImportModalProps) {
  const [inputText, setInputText] = useState("");
  const [errorDetails, setErrorDetails] = useState<{
    message: string;
    line?: number;
    column?: number;
    character?: number;
  } | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [stats, setStats] = useState<{
    examen: string;
    matiere: string;
    exoCount: number;
    qCount: number;
    totalPoints: number;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize with current JSON text when opened
  useEffect(() => {
    if (isOpen) {
      setInputText(currentJsonText);
      validateJSON(currentJsonText);
    }
  }, [isOpen, currentJsonText]);

  const getLineAndColOfPosition = (text: string, pos: number) => {
    const lines = text.slice(0, pos).split("\n");
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    return { line, column };
  };

  const validateJSON = (text: string) => {
    if (!text.trim()) {
      setErrorDetails(null);
      setWarnings([]);
      setStats(null);
      return;
    }

    try {
      const parsed = JSON.parse(text);
      setErrorDetails(null);

      // Structure Validations (Key checks)
      const currentWarnings: string[] = [];
      
      if (Array.isArray(parsed)) {
        currentWarnings.push(`Import groupé détecté : ${parsed.length} devoir(s) à importer.`);
        
        let totalExos = 0;
        let totalQs = 0;
        let totalPts = 0;
        let invalidCount = 0;
        
        parsed.forEach((item: any, idx) => {
          const mainData = item.data || item;
          if (mainData && Array.isArray(mainData.exercices)) {
            totalExos += mainData.exercices.length;
            mainData.exercices.forEach((ex: any) => {
              if (ex.questions && Array.isArray(ex.questions)) {
                totalQs += ex.questions.length;
              }
              const p = parseFloat(String(ex.points));
              totalPts += isNaN(p) ? 0 : p;
            });
          } else {
            invalidCount++;
          }
        });
        
        if (invalidCount > 0) {
          currentWarnings.push(`${invalidCount} élément(s) de l'échantillon ne possède pas une structure valide.`);
        }
        
        setWarnings(currentWarnings);
        
        setStats({
          examen: `Collection de devoirs (${parsed.length})`,
          matiere: `${totalExos} exercices au total`,
          exoCount: totalExos,
          qCount: totalQs,
          totalPoints: totalPts,
        });
      } else {
        if (!parsed.exercices) {
          currentWarnings.push("La clé principale 'exercices' est manquante.");
        } else if (!Array.isArray(parsed.exercices)) {
          currentWarnings.push("La clé 'exercices' doit être un tableau d'objets (array []).");
        }

        if (!parsed.examen) {
          currentWarnings.push("La métadonnée 'examen' est absente. Le titre sera vide.");
        }
        if (!parsed.matiere) {
          currentWarnings.push("La métadonnée 'matiere' est absente. Le sous-titre sera vide.");
        }

        setWarnings(currentWarnings);

        // Compute statistics for the preview validation block
        if (parsed.exercices && Array.isArray(parsed.exercices)) {
          let qCount = 0;
          let totalPoints = 0;

          parsed.exercices.forEach((ex: any) => {
            if (ex.questions && Array.isArray(ex.questions)) {
              qCount += ex.questions.length;
            }
            const p = parseFloat(String(ex.points));
            totalPoints += isNaN(p) ? 0 : p;
          });

          setStats({
            examen: parsed.examen || "Non renseigné",
            matiere: parsed.matiere || "Non renseigné",
            exoCount: parsed.exercices.length,
            qCount,
            totalPoints,
          });
        } else {
          setStats(null);
        }
      }
    } catch (err: any) {
      setStats(null);
      setWarnings([]);

      // Try to parse character index from default NodeJS/Vite browser JSON parsing error message
      // English: "Expected ',' or '}' after property value in JSON at position 123"
      // French: "Unexpected token } in JSON at position 123"
      const positionMatch = err.message.match(/at position (\d+)/i) || err.message.match(/position (\d+)/i);
      let line = undefined;
      let column = undefined;
      let character = undefined;

      if (positionMatch && positionMatch[1]) {
        character = parseInt(positionMatch[1], 10);
        const coords = getLineAndColOfPosition(text, character);
        line = coords.line;
        column = coords.column;
      } else {
        // Fallback checks using syntax-level scan for simple common slip-ups
        // Like trail comma, unclosed bracket, etc.
      }

      setErrorDetails({
        message: err.message,
        line,
        column,
        character,
      });
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setInputText(text);
    validateJSON(text);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setInputText(result);
      validateJSON(result);
      setSuccessMsg(`Fichier "${file.name}" chargé avec succès !`);
      setTimeout(() => setSuccessMsg(""), 4000);
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(inputText);
      const formatted = JSON.stringify(parsed, null, 2);
      setInputText(formatted);
      validateJSON(formatted);
    } catch (e) {
      // Cannot format invalid json
    }
  };

  const handleSave = () => {
    try {
      const parsed = JSON.parse(inputText);
      if (!Array.isArray(parsed) && !parsed.exercices) {
        // Prevent importing blank exercices structure unless confirmed
        if (!confirm("Attention : le tableau des exercices est absent dans ce JSON. Voulez-vous tout de même l'importer ?")) {
          return;
        }
      }
      onImport(parsed, inputText);
      onClose();
    } catch (err: any) {
      alert("Impossible d'importer un JSON erroné. Veuillez corriger l'erreur d'abord.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ibm-gray-100/60 backdrop-blur-sm">
      <div className="bg-white rounded-sm shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-ibm-gray-10 border-b border-ibm-gray-20">
          <div className="flex items-center gap-2">
            <FileJson size={20} className="text-ibm-blue" />
            <span className="font-serif text-lg font-semibold text-ibm-gray-100">
              Importer ou Coller une Épreuve JSON
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-ibm-gray-85 hover:bg-ibm-gray-20 rounded-sm transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left panel: Saisie zone */}
          <div className="flex-1 flex flex-col p-5 border-b md:border-b-0 md:border-r border-ibm-gray-20 overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs uppercase tracking-wider font-mono font-bold text-ibm-gray-80">
                Éditeur JSON & Zone de Coller
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={formatJson}
                  disabled={!!errorDetails || !inputText.trim()}
                  className="px-2.5 py-1 text-xs border border-ibm-gray-20 rounded-sm hover:bg-ibm-gray-10 text-ibm-gray-80 disabled:opacity-40 disabled:hover:bg-transparent font-mono cursor-pointer transition-colors"
                >
                  Indenter / Formater
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInputText("");
                    validateJSON("");
                  }}
                  className="px-2.5 py-1 text-xs border border-red-200 rounded-sm hover:bg-red-50 text-red-700 font-mono cursor-pointer transition-colors"
                >
                  Effacer
                </button>
              </div>
            </div>

            {/* Drag and Drop Textarea container */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex-1 relative border rounded-sm flex flex-col ${
                isDragging 
                  ? "border-ibm-blue bg-ibm-blue/5 ring-2 ring-ibm-blue/25" 
                  : "border-ibm-gray-20 bg-ibm-gray-10/40"
              }`}
            >
              <textarea
                value={inputText}
                onChange={handleTextChange}
                placeholder="Remplissez un code JSON correct ou glissez-déposez un fichier .json ici..."
                spellCheck={false}
                className="w-full h-full p-4 font-mono text-xs text-ibm-gray-100 bg-transparent outline-none resize-none leading-relaxed flex-1"
              />

              {isDragging && (
                <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center p-6 text-center pointer-events-none border-2 border-dashed border-ibm-blue animate-pulse rounded-sm">
                  <Upload size={40} className="text-ibm-blue mb-2.5" />
                  <p className="font-semibold text-ibm-gray-100 text-sm">Déposez votre fichier .json ici</p>
                  <p className="text-xs text-ibm-gray-70 mt-1">L'application l'importera et le validera automatiquement.</p>
                </div>
              )}
            </div>

            {/* Drag & Drop Trigger Bar */}
            <div className="mt-3 bg-ibm-gray-10/80 border border-ibm-gray-20 p-3 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-ibm-gray-80 text-center sm:text-left">
                {successMsg ? (
                  <span className="text-green-600 font-medium flex items-center gap-1.5 justify-center sm:justify-start">
                    <Check size={14} /> {successMsg}
                  </span>
                ) : (
                  "Sélectionner un fichier sur votre ordinateur (.json) :"
                )}
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto px-4 py-1.5 bg-ibm-gray-80 text-white hover:bg-ibm-gray-100 rounded-sm font-mono font-bold text-xs uppercase tracking-wide cursor-pointer transition-colors text-center"
              >
                Parcourir un fichier...
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                accept=".json,application/json" 
                onChange={handleFileChange} 
                className="hidden" 
              />
            </div>
          </div>

          {/* Right panel: Live Diagnostic & Statistics Preview */}
          <div className="w-full md:w-[400px] bg-ibm-gray-10/40 p-5 flex flex-col overflow-y-auto shrink-0 border-t md:border-t-0 border-ibm-gray-20 justify-between">
            <div className="space-y-4">
              <h4 className="text-xs uppercase tracking-wider font-mono font-bold text-ibm-gray-80 border-b pb-1.5">
                Diagnostic & Validation Live
              </h4>

              {/* Status Display */}
              {!inputText.trim() ? (
                <div className="p-4 border border-dashed border-ibm-gray-20 rounded-sm text-center py-12 text-ibm-gray-70 bg-white">
                  <FileJson className="mx-auto mb-2 opacity-40 text-ibm-gray-85" size={24} />
                  <p className="text-xs">Saisissez du code JSON ou importez un fichier pour initier l'analyse.</p>
                </div>
              ) : errorDetails ? (
                /* RED ERROR CONTAINER - ADVANCED DEBUG */
                <div className="p-4 bg-red-50 border border-red-200 rounded-sm space-y-3">
                  <div className="flex items-start gap-2 text-red-800">
                    <BadgeAlert size={18} className="shrink-0 mt-0.5 text-red-600" />
                    <div>
                      <p className="font-bold text-xs uppercase font-mono">Syntaxe JSON Invalide</p>
                      <p className="text-xs font-mono break-all mt-1">{errorDetails.message}</p>
                    </div>
                  </div>

                  {(errorDetails.line !== undefined || errorDetails.column !== undefined) && (
                    <div className="bg-white/80 border border-red-100 p-2.5 rounded-sm font-mono text-[11px] text-red-900 space-y-1">
                      <p className="font-semibold text-xs border-b pb-1 mb-1 border-red-50">Localisation précise :</p>
                      {errorDetails.line !== undefined && (
                        <p>Ligne : <span className="font-bold underline text-red-700">{errorDetails.line}</span></p>
                      )}
                      {errorDetails.column !== undefined && (
                        <p>Colonne / Caractère : <span className="font-bold text-red-700">{errorDetails.column}</span></p>
                      )}
                      <p className="text-[10px] text-ibm-gray-70 italic mt-1.5">
                        Astuce : cherchez une virgule en trop, des accolades non fermées ou des guillemets brisés juste avant cette coordonnée.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* GREEN SUCCESS CONTAINER WITH OPTIONAL WARNINGS */
                <div className="space-y-3.5">
                  <div className="p-4 bg-green-50 border border-green-250 text-green-900 rounded-sm flex items-start gap-2.5">
                    <Check size={18} className="shrink-0 mt-0.5 text-green-600" />
                    <div>
                      <p className="font-bold text-xs uppercase font-mono">Syntaxe JSON Parfaite</p>
                      <p className="text-xs mt-0.5">La structure est analysable et lisible par l'application.</p>
                    </div>
                  </div>

                  {/* Schema warnings */}
                  {warnings.length > 0 && (
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-sm space-y-1">
                      <p className="font-bold text-xs uppercase font-mono flex items-center gap-1.5 text-amber-800">
                        <AlertTriangle size={14} /> Attention (Structure) :
                      </p>
                      <ul className="list-disc pl-4 text-xs space-y-1 pt-1">
                        {warnings.map((w, idx) => (
                          <li key={idx} className="text-amber-850 leading-normal">{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Summary / Stats Preview */}
                  {stats && (
                    <div className="bg-white border border-ibm-gray-20 p-4 rounded-sm space-y-3 shadow-sm">
                      <p className="font-bold text-xs uppercase font-mono text-ibm-gray-80 border-b pb-1 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-ibm-blue" />
                        Aperçu de la grille :
                      </p>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-ibm-gray-75 font-mono block text-[10px]">EXAMEN</span>
                          <span className="font-semibold text-ibm-gray-100 line-clamp-1">{stats.examen}</span>
                        </div>
                        <div>
                          <span className="text-ibm-gray-75 font-mono block text-[10px]">MATIÈRE / FILIÈRE</span>
                          <span className="font-semibold text-ibm-gray-90 line-clamp-1">{stats.matiere}</span>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-ibm-gray-10">
                          <div>
                            <span className="text-[10px] text-ibm-gray-75 font-mono block">EXERCICES</span>
                            <span className="text-base font-bold text-ibm-gray-90 font-mono">{stats.exoCount}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-ibm-gray-75 font-mono block">QUESTIONS</span>
                            <span className="text-base font-bold text-ibm-gray-90 font-mono">{stats.qCount}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-ibm-gray-75 font-mono block">TOTAL</span>
                            <span className="text-base font-bold text-ibm-blue font-mono">{stats.totalPoints} pts</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Actions of sidebar */}
            <div className="pt-4 border-t border-ibm-gray-20 mt-6 space-y-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={!!errorDetails || !inputText.trim()}
                className="w-full py-2.5 bg-ibm-blue text-white rounded-sm font-mono font-bold text-xs uppercase tracking-widest disabled:opacity-40 select-none shadow-md transition-all enabled:hover:bg-blue-700 enabled:active:scale-95 text-center cursor-pointer"
              >
                Appliquer et Valider la Grille
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 bg-white border border-ibm-gray-20 text-ibm-gray-80 rounded-sm font-mono font-bold text-[10px] uppercase tracking-wider hover:bg-ibm-gray-10 transition-colors text-center cursor-pointer"
              >
                Annuler
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
