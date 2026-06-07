import React, { useState } from "react";
import { X, Copy, Check, BookOpen, AlertCircle, FileText, HelpCircle } from "lucide-react";

export function GuideModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sampleJson = `{
  "examen": "Titre de l'examen",
  "matiere": "MatiÃ¨re â€” filiÃ¨re",
  "session": "Session",
  "exercices": [
    {
      "titre": "Exercice 1 â€” ...",
      "points": 3,
      "intro": "Ã‰noncÃ© avec $formules$.",
      "questions": [
        { "q": "1.a", "b": "0,5", "tech": "MÃ©thode + calcul.", "ans": "$rÃ©sultat$ âœ“" },
        { "q": "1.b", "b": "0,5", "tech": "...", "ans": "..." }
      ]
    }
  ]
}`;

  const copyJson = () => {
    navigator.clipboard.writeText(sampleJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ibm-gray-100/60 backdrop-blur-sm">
      <div className="bg-white rounded-sm shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-ibm-gray-10 border-b border-ibm-gray-20">
          <div className="flex items-center gap-2">
            <BookOpen size={20} className="text-ibm-blue" />
            <span className="font-serif text-lg font-semibold text-ibm-gray-100">
              Guide â€” CrÃ©er une grille de correction
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-ibm-gray-85 hover:bg-ibm-gray-20 rounded-sm transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Unified Scrollable Documentation Area without Tabs */}
        <div className="p-6 overflow-y-auto flex-1 text-sm leading-relaxed text-ibm-gray-90 space-y-8 bg-ibm-gray-10/20">
          
          {/* Section 1: Introduction & Flow */}
          <div className="space-y-4">
            <div className="bg-ibm-blue/5 border-l-4 border-ibm-blue p-4 text-ibm-gray-100">
              <p className="font-semibold text-base mb-1">
                Transformer une Ã©preuve PDF ou papier en grille de correction JSON
              </p>
              <p className="text-xs text-ibm-gray-80">
                Ce guide vous accompagne pas Ã  pas pour structurer vos Ã©preuves d'examens. Une fois le JSON rempli, l'application gÃ©nÃ¨re instantanÃ©ment la grille de correction interactive.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-ibm-gray-20 bg-white rounded-sm">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ibm-blue"></span>
                  Saisie & Ã‰dition en temps rÃ©el
                </h4>
                <p className="text-xs text-ibm-gray-80 leading-relaxed">
                  Activez l'interrupteur <strong>â€œÃ‰diterâ€</strong> dans la barre d'outils, puis double-cliquez sur n'importe quel texte du document pour le modifier Ã  la volÃ©e. Tapez le texte, formule LaTeX comprise, puis cliquez sur <strong>EntrÃ©e</strong> pour l'enregistrer. Le panneau JSON est mis Ã  jour et synchronisÃ© instantanÃ©ment.
                </p>
              </div>

              <div className="p-4 border border-ibm-gray-20 bg-white rounded-sm">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-ibm-blue"></span>
                  RÃ©organisation
                </h4>
                <p className="text-xs text-ibm-gray-80 leading-relaxed">
                  RÃ©ordonnez d'un clic vos exercices par glisser-dÃ©poser â ¿ ou via les boutons flÃ©chÃ©s â†‘â†“ directement dans le document. Les questions et barÃ¨mes se recalibrent automatiquement.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: JSON Format & Schema */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-ibm-gray-100 uppercase tracking-wider font-mono border-b pb-1">
              1. Structure gÃ©nÃ©rale du fichier JSON
            </h3>
            
            <table className="w-full text-left text-xs border border-ibm-gray-20 border-collapse bg-white">
              <thead>
                <tr className="bg-ibm-gray-10 font-mono text-[10px] uppercase border-b border-ibm-gray-20">
                  <th className="p-2.5 border-r border-ibm-gray-20">ClÃ©</th>
                  <th className="p-2.5 border-r border-ibm-gray-20 text-center">Obligatoire</th>
                  <th className="p-2.5">RÃ´le & DonnÃ©es attendues</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-ibm-gray-20">
                  <td className="p-2.5 border-r border-ibm-gray-20 font-mono text-ibm-blue font-semibold">"examen"</td>
                  <td className="p-2.5 border-r border-ibm-gray-20 text-center text-ibm-gray-80">Optionnel</td>
                  <td className="p-2.5 text-ibm-gray-80">Titre gÃ©nÃ©ral affichÃ© en haut de la page (ex: "Examen National du BaccalaurÃ©at 2026")</td>
                </tr>
                <tr className="border-b border-ibm-gray-20">
                  <td className="p-2.5 border-r border-ibm-gray-20 font-mono text-ibm-blue font-semibold">"matiere"</td>
                  <td className="p-2.5 border-r border-ibm-gray-20 text-center text-ibm-gray-80">Optionnel</td>
                  <td className="p-2.5 text-ibm-gray-80">MatiÃ¨re, spÃ©cialitÃ© ou filiÃ¨re (ex: "MathÃ©matiques â€” Sciences Physiques")</td>
                </tr>
                <tr className="border-b border-ibm-gray-20">
                  <td className="p-2.5 border-r border-ibm-gray-20 font-mono text-ibm-blue font-semibold">"session"</td>
                  <td className="p-2.5 border-r border-ibm-gray-20 text-center text-ibm-gray-85">Optionnel</td>
                  <td className="p-2.5 text-ibm-gray-80">LibellÃ© d'en-tÃªte (ex: "Session ordinaire")</td>
                </tr>
                <tr className="border-b border-ibm-gray-20">
                  <td className="p-2.5 border-r border-ibm-gray-20 font-mono text-ibm-blue font-semibold">"exercices"</td>
                  <td className="p-2.5 border-r border-ibm-gray-20 text-center font-bold text-red-600">Oui</td>
                  <td className="p-2.5 text-ibm-gray-80">Liste des diffÃ©rents exercices contenant titre, Ã©noncÃ© et questions (voir dÃ©tails ci-dessous)</td>
                </tr>
              </tbody>
            </table>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-white p-4 border border-ibm-gray-20 rounded-sm">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono mb-2 border-b pb-1 text-ibm-blue">
                  Un Exercice ("exercices")
                </h4>
                <table className="w-full text-left text-xs border-collapse">
                  <tbody>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"titre"</td>
                      <td className="py-2 text-ibm-gray-80">IntitulÃ© de l'exercice (dans la bande supÃ©rieure)</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"points"</td>
                      <td className="py-2 text-ibm-gray-80">Total des points allouÃ©s Ã  l'exercice (ex: <code>3</code>)</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"intro"</td>
                      <td className="py-2 text-ibm-gray-80">Ã‰noncÃ© initial, hypothÃ¨ses de dÃ©part ou donnÃ©es principales</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"questions"</td>
                      <td className="py-2 text-ibm-gray-80">Liste ordonnÃ©e de questions (voir paramÃ¨tres ci-dessous)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-white p-4 border border-ibm-gray-20 rounded-sm">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono mb-2 border-b pb-1 text-ibm-blue">
                  Une Question ("questions")
                </h4>
                <table className="w-full text-left text-xs border-collapse">
                  <tbody>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"q"</td>
                      <td className="py-2 text-ibm-gray-80">NumÃ©ro de la question (ex: <code>"1.a"</code>, <code>"2"</code>)</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"b"</td>
                      <td className="py-2 text-ibm-gray-80">BarÃ¨me exact de la question (ex: <code>"0,5"</code>, ou <code>"*"</code> si non chiffrÃ©)</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"tech"</td>
                      <td className="py-2 text-ibm-gray-80">MÃ©thodes & calculs fondamentaux attendus du candidat</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-10">
                      <td className="py-2 pr-4 font-mono text-ibm-gray-100 font-semibold">"ans"</td>
                      <td className="py-2 text-ibm-gray-80">RÃ©sultats exacts et rÃ©ponses finales (mettez un <strong>âœ“</strong> pour colorer en vert)</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-4 font-mono text-red-600 font-semibold">"note"</td>
                      <td className="py-1.5 text-ibm-gray-80 text-[11px]">Commentaire transverse occupant l'intÃ©gralitÃ© de la largeur des colonnes</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 3: Math Formulas & Rules */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-ibm-gray-100 uppercase tracking-wider font-mono border-b pb-1">
              2. Ã‰crire des MathÃ©matiques (KaTeX)
            </h3>
            
            <div className="bg-amber-50 border border-amber-250 text-amber-950 p-4 rounded-sm">
              <h4 className="font-bold text-xs uppercase font-mono tracking-wide flex items-center gap-1.5 mb-1 text-amber-900">
                <AlertCircle size={15} />
                La RÃ¨gle d'or du JSON : Doubler les antislash (\\)
              </h4>
              <p className="text-xs">
                Dans une chaÃ®ne de caractÃ¨res JSON, le caractÃ¨re <code>\</code> sert Ã  l'Ã©chappement systÃ¨me. Vous devez donc <strong>obligatoirement doubler les antislashs LaTeX</strong>. Tapez <code>\\frac</code> au lieu de <code>\frac</code> et <code>\\vec</code> au lieu de <code>\vec</code>.
              </p>
            </div>

            <div className="p-4 border border-ibm-gray-20 bg-white rounded-sm">
              <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono mb-3">
                MÃ©mento de syntaxe LaTeX
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Fraction</span>
                  <span className="text-ibm-blue">\\\\frac&#123;a&#125;&#123;b&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Racine carrÃ©e</span>
                  <span className="text-ibm-blue">\\\\sqrt&#123;d&#125; ou \\\\sqrt[3]&#123;x&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Exposant / Indice</span>
                  <span className="text-ibm-blue">x^2  /  u_n  /  e^&#123;x-1&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Vecteur</span>
                  <span className="text-ibm-blue">\\\\vec&#123;u&#125;  /  \\\\overrightarrow&#123;AB&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Produits Vectoriel / Scalaire</span>
                  <span className="text-ibm-blue">\\\\wedge  /  \\\\cdot</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Coefficients combinatoires</span>
                  <span className="text-ibm-blue">\\\\binom&#123;N&#125;&#123;K&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Limites</span>
                  <span className="text-ibm-blue">\\\\lim_&#123;x\\\\to 0^&#123;+&#125;&#125;</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-ibm-gray-10 font-mono">
                  <span className="text-ibm-gray-80">Grec & Symboles</span>
                  <span className="text-ibm-blue">\\\\alpha \\\\pi \\\\Omega \\\\infty</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Workflow Step by step & Diagnostic */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-ibm-gray-100 uppercase tracking-wider font-mono border-b pb-1">
              3. MÃ©thode pas-Ã -pas & RÃ©solution des anomalies
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono">Ã‰tapes Ã  suivre</h4>
                <ol className="list-decimal pl-4 text-xs space-y-2 text-ibm-gray-80">
                  <li><strong>Structure du PDF :</strong> Notez l'ensemble des exercices du sujet original avec leur notation totale respective.</li>
                  <li><strong>EntrÃ©e des Exercices :</strong> RÃ©digez le bloc de l'exercice au format JSON, en copiant si nÃ©cessaire les constantes ou les prÃ©requis fondamentaux dans `intro`.</li>
                  <li><strong>SpÃ©cification des questions :</strong> Renseignez pour chaque item la question `q`, son barÃ¨me `b`, la dÃ©duction technique `tech` et le rÃ©sultat final `ans`.</li>
                  <li><strong>Finaliser le rendu :</strong> Ajustez la densitÃ©, les largeurs de colonnes et le mode d'impression dans l'onglet Apparence.</li>
                </ol>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-ibm-gray-100 text-xs uppercase font-mono">Troubleshooting & Erreurs courantes</h4>
                <table className="w-full text-left text-xs border border-ibm-gray-20 border-collapse bg-white">
                  <thead>
                    <tr className="bg-ibm-gray-10 font-mono text-[9px] border-b border-ibm-gray-20">
                      <th className="p-2 border-r border-ibm-gray-20">ProblÃ¨me</th>
                      <th className="p-2">Cause & Correction</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-ibm-gray-20">
                      <td className="p-2 border-r border-ibm-gray-20 font-semibold text-ibm-gray-100 whitespace-nowrap">Bandeau d'erreur JSON</td>
                      <td className="p-2 text-ibm-gray-80">Guillemet ou virgule manquant(e), accolade ou tableau mal fermÃ©. VÃ©rifiez la structure.</td>
                    </tr>
                    <tr className="border-b border-ibm-gray-20">
                      <td className="p-2 border-r border-ibm-gray-20 font-semibold text-ibm-gray-100 whitespace-nowrap">Formule brutes ($...)</td>
                      <td className="p-2 text-ibm-gray-80">VÃ©rifiez que vous avez doublÃ© les antislashs (<code>\\\\</code> au lieu de <code>\\</code>).</td>
                    </tr>
                    <tr>
                      <td className="p-2 border-r border-ibm-gray-20 font-semibold text-ibm-gray-100 whitespace-nowrap">Total des points faux</td>
                      <td className="p-2 text-ibm-gray-80">La variable <code>points</code> doit Ãªtre entrÃ©e sous forme de nombre (ex: <code>3</code>) et non de texte.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

        {/* Footer with template copy */}
        <div className="px-6 py-4 bg-ibm-gray-10 border-t border-ibm-gray-20 flex justify-between items-center shrink-0">
          <div className="text-xs text-ibm-gray-80 font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
            Gabarit de base :
          </div>
          <button 
            onClick={copyJson}
            className="flex items-center gap-2 px-4 py-2 bg-ibm-gray-80 text-white hover:bg-ibm-gray-100 rounded-sm transition-colors font-mono font-bold text-xs uppercase tracking-wider select-none cursor-pointer"
          >
            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
            {copied ? "ModÃ¨le CopiÃ© !" : "Copier le gabarit JSON"}
          </button>
        </div>
      </div>
    </div>
  );
}
