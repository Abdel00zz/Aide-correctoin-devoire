import React from "react";
import { ExamData, Exercise, Question, ColKey, Settings } from "../../types";
import { DocColors, COL_META } from "../../config/presets";
import { EditableMath } from "../EditableMath";
import { ExerciseBadge } from "./ExerciseBadge";
import { AdviceSection } from "./AdviceSection";
import { parseExerciseTitle } from "../../utils/exerciseTitle";
import {
  GridStyle, getTableClass, getHeaderTrStyle, getThClass, getTdClass, vBorder,
} from "../../utils/gridStyles";

interface DocumentSheetProps {
  data: ExamData;
  settings: Settings;
  colors: DocColors;
  gridStyle: GridStyle;
  visibleCols: ColKey[];
  totalPoints: number;
  fitScale: number;
  isFitted: boolean;
  updateMeta: (key: keyof ExamData, value: string) => void;
  updateExo: (i: number, key: keyof Exercise, value: any) => void;
  updateQuestion: (i: number, j: number, key: keyof Question, value: string) => void;
  moveExo: (i: number, dir: number) => void;
  onChangeData: (next: ExamData) => void;
}

export function DocumentSheet(props: DocumentSheetProps) {
  const {
    data, settings, colors, gridStyle, visibleCols, totalPoints,
    fitScale, isFitted, updateMeta, updateExo, updateQuestion, moveExo, onChangeData,
  } = props;
  const { typography: ty, editMode } = settings;
  const cellPad = `${ty.rowPad}px 8px`;
  const tableStyle: React.CSSProperties = { tableLayout: "fixed", width: "100%" };

  // Largeurs de colonnes : poids relatifs convertis en pourcentages.
  const totalW = visibleCols.reduce((s, c) => s + (settings.colWidths[c] || 1), 0) || 1;
  const colWidth = (c: ColKey) => `${(((settings.colWidths[c] || 1) / totalW) * 100).toFixed(2)}%`;
  const renderColgroup = (withSide: boolean) => (
    <colgroup>
      {withSide && <col style={{ width: "2.2rem" }} />}
      {visibleCols.map((c) => <col key={c} style={{ width: colWidth(c) }} />)}
    </colgroup>
  );

  const cellStyle = (c: ColKey): React.CSSProperties => ({
    padding: cellPad,
    fontSize: c === "b" ? `${ty.baremeFs}px` : undefined,
    color: c === "b" ? colors.accent : c === "q" ? colors.head : undefined,
  });

  const renderQuestionCells = (ex: Exercise, i: number, q: Question, j: number) =>
    visibleCols.map((c, colIdx) => (
      <EditableMath
        key={c}
        tagName="td"
        className={getTdClass(gridStyle, c, colIdx === visibleCols.length - 1)}
        style={cellStyle(c)}
        value={q[c] || ""}
        onChange={(v) => updateQuestion(i, j, c, v)}
        isEditingGlobal={editMode}
      />
    ));

  // En-tête d'exercice (mode normal) avec badge.
  const renderExerciseHeader = (ex: Exercise, i: number) => {
    const parsed = parseExerciseTitle(ex.titre);
    return (
      <div
        className="flex px-3 py-2 justify-between items-center gap-3 mb-2 border-l-[3px]"
        style={{ borderLeftColor: colors.head, backgroundColor: colors.headBg }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ExerciseBadge kind={parsed.kind} number={parsed.number} colors={colors} />
          <h3 className="font-serif text-lg font-semibold m-0 truncate" style={{ color: colors.head }}>
            {parsed.kind !== "none" ? (
              <EditableMath value={parsed.rest} onChange={(v) => updateExo(i, "titre", composeTitle(parsed, v))} isEditingGlobal={editMode} />
            ) : (
              <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={editMode} />
            )}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {editMode && (
            <div className="flex gap-1 no-print">
              <button onClick={() => moveExo(i, -1)} className="border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↑</button>
              <button onClick={() => moveExo(i, 1)} className="border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↓</button>
            </div>
          )}
          {ex.points != null && (
            <span className="font-mono font-medium text-sm whitespace-nowrap" style={{ color: colors.accent }}>
              <EditableMath value={String(ex.points)} onChange={(v) => updateExo(i, "points", v)} isEditingGlobal={editMode} /> pts
            </span>
          )}
        </div>
      </div>
    );
  };

  // Bandeau vertical de gauche (mode fusionné) : badge seul, centré et orienté
  // bas→haut. Aucun libellé descriptif accolé (la description reste dans l'intro).
  const renderFusedSide = (ex: Exercise, i: number, rowSpan: number) => {
    const parsed = parseExerciseTitle(ex.titre);
    return (
      <td
        rowSpan={rowSpan}
        className={`${vBorder(gridStyle, true)} border-l-2 align-middle text-center p-1`}
        style={{ borderLeftColor: colors.head, backgroundColor: colors.headBg }}
      >
        <div className="flex flex-col items-center justify-center gap-1.5 h-full">
          {parsed.kind !== "none" ? (
            <ExerciseBadge kind={parsed.kind} number={parsed.number} colors={colors} vertical />
          ) : (
            <span className="[writing-mode:vertical-rl] rotate-180 font-serif font-semibold text-xs whitespace-nowrap" style={{ color: colors.head }}>
              <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={editMode} />
            </span>
          )}
          {ex.points != null && (
            <span className="[writing-mode:vertical-rl] rotate-180 font-mono text-[10px] font-semibold whitespace-nowrap" style={{ color: colors.accent }}>
              {String(ex.points)} pts
            </span>
          )}
        </div>
      </td>
    );
  };

  return (
    <div className="sheet-container overflow-auto origin-top transition-transform h-auto">
      <div
        className="doc-latex p-8 pb-16 outline-none bg-white transition-colors"
        style={{
          fontSize: `${ty.docFs}px`,
          transform: isFitted ? `scale(${fitScale})` : "none",
          transformOrigin: "top center",
          minWidth: "720px",
        }}
      >
        {/* En-tête / métadonnées */}
        <div className="pb-4 mb-6 flex flex-wrap justify-between items-end gap-4" style={{ borderBottom: `2px solid ${colors.head}` }}>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.15em] font-medium mb-1" style={{ color: colors.accent }}>
              <EditableMath value={data.session || ""} onChange={(v) => updateMeta("session", v)} isEditingGlobal={editMode} />
            </div>
            <h1 className="font-serif text-2xl font-semibold m-0 tracking-tight leading-tight" style={{ color: colors.head }}>
              <EditableMath value={data.examen || ""} onChange={(v) => updateMeta("examen", v)} isEditingGlobal={editMode} />
            </h1>
            <div className="text-ibm-gray-80 text-sm mt-1">
              <EditableMath value={data.matiere || ""} onChange={(v) => updateMeta("matiere", v)} isEditingGlobal={editMode} />
            </div>
          </div>
          <div className="text-right flex flex-col font-mono">
            <span className="text-3xl font-medium m-0 leading-none" style={{ color: colors.accent }}>{totalPoints}</span>
            <span className="text-[10px] uppercase tracking-widest text-ibm-gray-80 mt-1">Points Total</span>
          </div>
        </div>

        {/* Contenu */}
        {!settings.fuse ? (
          <div className="flex flex-col" style={{ gap: `${ty.exoGap}px` }}>
            {data.exercices.map((ex, i) => (
              <div key={i} className="break-inside-avoid">
                {renderExerciseHeader(ex, i)}
                {ex.intro && (
                  <div className="border-l-[3px] border-l-ibm-gray-20 text-ibm-gray-80 text-[0.95em] mb-2 leading-snug" style={{ padding: `${ty.introPad}px 12px`, backgroundColor: `${colors.headBg}1F` }}>
                    <EditableMath value={ex.intro} onChange={(v) => updateExo(i, "intro", v)} isEditingGlobal={editMode} tagName="div" />
                  </div>
                )}
                <table className={getTableClass(gridStyle)} style={tableStyle}>
                  {renderColgroup(false)}
                  <thead>
                    <tr className="border-b" style={getHeaderTrStyle(gridStyle, colors)}>
                      {visibleCols.map((c, colIdx) => (
                        <th key={c} className={getThClass(gridStyle, colIdx === visibleCols.length - 1)} style={{ color: colors.head }}>
                          {COL_META[c]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ex.questions.map((q, j) =>
                      q.note ? (
                        <tr key={j} className="italic text-[0.9em] text-ibm-gray-80" style={{ backgroundColor: `${colors.accent}12` }}>
                          <EditableMath
                            tagName="td"
                            colSpan={visibleCols.length}
                            className={`${gridStyle !== "minimalist" && gridStyle !== "editorial" ? "border border-ibm-gray-20" : "border-b border-ibm-gray-20/50"}`}
                            style={{ padding: cellPad }}
                            value={q.note}
                            onChange={(v) => updateQuestion(i, j, "note", v)}
                            isEditingGlobal={editMode}
                          />
                        </tr>
                      ) : (
                        <tr key={j} className="border-b border-ibm-gray-10/40 group transition-colors duration-150 hover:bg-ibm-gray-10/15" style={{ backgroundColor: colors.zebraOn && j % 2 === 1 ? `${colors.zebra}2F` : "transparent" }}>
                          {renderQuestionCells(ex, i, q, j)}
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-sm overflow-hidden">
            <table className={getTableClass(gridStyle)} style={tableStyle}>
              {renderColgroup(true)}
              <thead>
                <tr className="border-b" style={getHeaderTrStyle(gridStyle, colors)}>
                  <th className={vBorder(gridStyle)}></th>
                  {visibleCols.map((c, colIdx) => (
                    <th key={c} className={getThClass(gridStyle, colIdx === visibleCols.length - 1)} style={{ color: colors.head }}>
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
                        {renderFusedSide(ex, i, rowSpan)}
                        <EditableMath
                          tagName="td"
                          colSpan={visibleCols.length}
                          className={`border-b border-ibm-gray-20/40 text-[0.9em] text-ibm-gray-80 italic opacity-85 ${vBorder(gridStyle)}`}
                          style={{ padding: cellPad, backgroundColor: `${colors.headBg}11` }}
                          value={ex.intro}
                          onChange={(v) => updateExo(i, "intro", v)}
                          isEditingGlobal={editMode}
                        />
                      </tr>
                    )}
                    {qs.map((q, j) => (
                      <tr key={j} className="border-b border-ibm-gray-20" style={{ backgroundColor: colors.zebraOn && j % 2 === 1 ? `${colors.zebra}2F` : "transparent" }}>
                        {!ex.intro && j === 0 && renderFusedSide(ex, i, rowSpan)}
                        {q.note ? (
                          <EditableMath
                            tagName="td"
                            colSpan={visibleCols.length}
                            className={`italic text-[0.9em] text-ibm-gray-80 border-b border-ibm-gray-20/40 ${vBorder(gridStyle)}`}
                            style={{ padding: cellPad, backgroundColor: `${colors.accent}12` }}
                            value={q.note}
                            onChange={(v) => updateQuestion(i, j, "note", v)}
                            isEditingGlobal={editMode}
                          />
                        ) : (
                          renderQuestionCells(ex, i, q, j)
                        )}
                      </tr>
                    ))}
                  </tbody>
                );
              })}
            </table>
          </div>
        )}

        <AdviceSection data={data} colors={colors} editMode={editMode} onChange={onChangeData} />
      </div>
    </div>
  );
}

/** Recompose un titre "Exercice 1 — reste" à partir du badge et du libellé édité. */
function composeTitle(parsed: { kind: string; number: string }, rest: string): string {
  const word = parsed.kind === "probleme" ? "Problème" : "Exercice";
  const head = parsed.number ? `${word} ${parsed.number}` : word;
  return rest.trim() ? `${head} — ${rest.trim()}` : head;
}
