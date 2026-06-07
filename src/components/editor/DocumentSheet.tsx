import React from "react";
import { ExamData, Exercise, Question, ColKey, Settings } from "../../types";
import { DocColors, COL_META } from "../../config/presets";
import { EditableMath } from "../EditableMath";
import { ExerciseBadge } from "./ExerciseBadge";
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
  updateColLabel: (key: ColKey, value: string) => void;
}

export function DocumentSheet(props: DocumentSheetProps) {
  const {
    data, settings, colors, gridStyle, visibleCols, totalPoints,
    fitScale, isFitted, updateMeta, updateExo, updateQuestion, moveExo, updateColLabel,
  } = props;
  const { typography: ty, editMode } = settings;
  const printTextMode = settings.printTextMode || "color";
  const isSoftTech = gridStyle === "softtech";
  const cellPad = `${ty.rowPad}px 8px`;
  const introPad = isSoftTech ? `${Math.max(10, ty.introPad + 8)}px ${Math.max(16, ty.introPad + 16)}px` : `${ty.introPad}px 14px`;
  const softPaperBg = "color-mix(in srgb, var(--doc-head-bg) 18%, white)";
  const softIntroBg = "color-mix(in srgb, var(--doc-head-bg) 62%, white)";
  const softCheckerColor = "color-mix(in srgb, var(--doc-head-bg) 55%, #d8cdbb)";
  const softGridColor = "color-mix(in srgb, var(--doc-head-bg) 70%, #cbd5e1)";
  const softFrameColor = "color-mix(in srgb, var(--doc-head-bg) 58%, #94a3b8)";
  const tableStyle: React.CSSProperties = { tableLayout: "fixed", width: "100%" };
  const sideRailWidth = isSoftTech ? (ty.compact ? "4.15rem" : "4.85rem") : (ty.compact ? "3.75rem" : "4.25rem");
  const docStyle = {
    fontSize: `${ty.docFs}px`,
    transform: isFitted ? `scale(${fitScale})` : "none",
    transformOrigin: "top center",
    minWidth: "720px",
    "--doc-accent": colors.accent,
    "--doc-head": colors.head,
    "--doc-head-bg": colors.headBg,
    "--doc-zebra": colors.zebra,
    "--soft-page-bg": colors.zebra,
    "--soft-paper-bg": softPaperBg,
    "--soft-intro-bg": softIntroBg,
    "--soft-checker": softCheckerColor,
    "--soft-head-bg": colors.headBg,
    "--soft-grid": softGridColor,
    "--soft-frame": softFrameColor,
    "--doc-row-pad": `${ty.rowPad}px`,
    "--doc-head-pad": `${Math.max(3, ty.rowPad - 1)}px`,
    "--doc-th-fs": `${Math.max(8.5, ty.docFs - 3)}px`,
  } as React.CSSProperties;

  // Largeurs de colonnes : poids relatifs convertis en pourcentages.
  const totalW = visibleCols.reduce((s, c) => s + (settings.colWidths[c] || 1), 0) || 1;
  const colWidth = (c: ColKey) => `${(((settings.colWidths[c] || 1) / totalW) * 100).toFixed(2)}%`;
  const renderColgroup = (withSide: boolean) => (
    <colgroup>
      {withSide && <col style={{ width: sideRailWidth }} />}
      {visibleCols.map((c) => <col key={c} style={{ width: colWidth(c) }} />)}
    </colgroup>
  );

  const cellStyle = (c: ColKey): React.CSSProperties => {
    const style: React.CSSProperties = {
      padding: cellPad,
      fontSize: c === "b" ? `${ty.baremeFs}px` : undefined,
      color: c === "b" ? colors.accent : c === "q" ? colors.head : undefined,
    };

    if (gridStyle === "softtech") {
      if (c === "q") {
        style.backgroundColor = "var(--soft-page-bg)";
        style.color = "var(--doc-head)";
        style.fontWeight = 600;
        style.textAlign = "center";
      } else if (c === "b") {
        style.backgroundColor = "var(--soft-paper-bg)";
        style.color = "var(--doc-accent)";
        style.fontWeight = 600;
        style.textAlign = "center";
        style.verticalAlign = "middle";
      } else if (c === "tech") {
        style.backgroundColor = "var(--soft-paper-bg)";
        style.color = "var(--doc-head)";
        style.fontWeight = 300;
        style.lineHeight = 1.65;
      } else if (c === "ans") {
        style.backgroundColor = "var(--soft-paper-bg)";
        style.color = "var(--doc-head)";
        style.fontWeight = 600;
        style.lineHeight = 1.6;
      }
    } else if (gridStyle === "training") {
      if (c === "q") {
        style.backgroundColor = `${colors.headBg}15`;
      } else if (c === "tech") {
        style.backgroundColor = `${colors.headBg}08`;
        style.borderLeft = `3.5px solid ${colors.accent}`;
      } else if (c === "b") {
        style.backgroundColor = `${colors.headBg}04`;
      }
    } else if (gridStyle === "boxed") {
      if (c === "q") {
        style.backgroundColor = `${colors.headBg}0c`;
      } else if (c === "b") {
        style.backgroundColor = `${colors.headBg}05`;
      }
    } else if (gridStyle === "classic") {
      if (c === "q") {
        style.backgroundColor = `${colors.headBg}06`;
        style.color = colors.accent;
      }
    }

    return style;
  };

  const questionRowClass =
    gridStyle === "training"
      ? "group transition-colors duration-150 hover:bg-ibm-gray-10/35"
      : "border-b border-ibm-gray-10/40 group transition-colors duration-150 hover:bg-ibm-gray-10/15";

  const isBlank = (value?: string) => !String(value ?? "").trim();
  const shouldRenderQuestion = (q: Question) =>
    Boolean(q.note && !isBlank(q.note)) || !isBlank(q.b) || !isBlank(q.tech) || !isBlank(q.ans);
  const visibleQuestions = (questions: Question[] = []) =>
    questions.map((q, originalIndex) => ({ q, originalIndex })).filter(({ q }) => shouldRenderQuestion(q));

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
        isAnswer={c === "ans"}
      />
    ));

  // En-tête d'exercice (mode normal) avec badge.
  const renderExerciseHeader = (ex: Exercise, i: number) => {
    const parsed = parseExerciseTitle(ex.titre);
    const subtitle = parsed.kind !== "none" ? parsed.rest.trim() : "";
    return (
      <div
        className={`print-exercise-header flex justify-between items-center gap-3 ${isSoftTech ? "px-7 py-6 mb-0" : "px-3.5 py-2.5 mb-2"}`}
        style={{ backgroundColor: isSoftTech ? "transparent" : colors.headBg }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ExerciseBadge kind={parsed.kind} number={parsed.number} colors={colors} />
          {(parsed.kind === "none" || subtitle || editMode) && (
            <h3
              className={`${isSoftTech ? "font-sans text-[0.92rem] font-medium" : "font-serif text-lg font-bold"} m-0 truncate`}
              style={{ color: isSoftTech ? "#64748b" : colors.head }}
            >
              {parsed.kind !== "none" ? (
                <EditableMath value={parsed.rest} onChange={(v) => updateExo(i, "titre", composeTitle(parsed, v))} isEditingGlobal={editMode} />
              ) : (
                <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={editMode} />
              )}
            </h3>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {editMode && (
            <div className="flex gap-1 no-print">
              <button onClick={() => moveExo(i, -1)} className="border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↑</button>
              <button onClick={() => moveExo(i, 1)} className="border border-ibm-gray-20 bg-white hover:bg-ibm-gray-10 rounded-sm text-xs w-6 h-6 flex items-center justify-center">↓</button>
            </div>
          )}
          {ex.points != null && (
            <span className={`${isSoftTech ? "font-sans font-semibold text-[13px]" : "font-mono font-medium text-sm"} whitespace-nowrap`} style={{ color: isSoftTech ? "#64748b" : colors.accent }}>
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
    const getFusedSideBorderClass = () => {
      const base = "align-middle text-center px-2.5 py-3 select-none print-fused-side";
      switch (gridStyle) {
        case "minimalist":
          return `${base} border-r border-ibm-gray-90/10`;
        case "editorial":
          return `${base} border-r border-dotted border-ibm-gray-90/25`;
        case "boxed":
          return `${base} border-r border-ibm-gray-20/20`;
        case "training":
          return `${base} border-r border-ibm-gray-20/55`;
        case "softtech":
          return `${base} border-r border-blue-100 bg-transparent`;
        case "classic":
        default:
          return `${base} border-r border-ibm-gray-20/40`;
      }
    };

    return (
      <td
        rowSpan={rowSpan}
        className={getFusedSideBorderClass()}
        style={{ backgroundColor: isSoftTech ? "transparent" : `${colors.headBg}16`, verticalAlign: "middle", width: sideRailWidth }}
      >
        <div className="flex h-full min-h-[5.25rem] flex-col items-center justify-center gap-2">
          {parsed.kind !== "none" ? (
            <ExerciseBadge kind={parsed.kind} number={parsed.number} colors={colors} vertical />
          ) : (
            <span className="font-mono text-[10px] font-bold uppercase leading-tight" style={{ color: colors.head }}>
              <EditableMath value={ex.titre || ""} onChange={(v) => updateExo(i, "titre", v)} isEditingGlobal={editMode} />
            </span>
          )}
          {ex.points != null && (
            <span className="w-full border-t border-blue-100 pt-1.5 text-center font-mono text-[10px] font-bold leading-tight" style={{ color: colors.accent }}>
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
        className={`doc-latex grid-style-${gridStyle} print-mode-${printTextMode} p-8 pb-16 outline-none transition-colors ${isSoftTech ? "bg-[var(--soft-page-bg)]" : "bg-white"}`}
        style={docStyle}
      >
        {/* En-tête / métadonnées */}
        <div className="print-doc-header pb-4 mb-6 flex flex-wrap justify-between items-end gap-4" style={{ borderBottom: isSoftTech ? 0 : `2px solid ${colors.head}` }}>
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
          <div className="print-exercise-list flex flex-col" style={{ gap: `${ty.exoGap}px` }}>
            {data.exercices.map((ex, i) => (
              <div
                key={i}
                className={`print-exercise break-inside-avoid ${isSoftTech ? "softtech-card bg-[var(--soft-paper-bg)] overflow-hidden" : ""}`}
              >
                {renderExerciseHeader(ex, i)}
                {ex.intro && (
                  <div
                    className={`print-intro text-[1.05em] font-bold text-center leading-relaxed ${isSoftTech ? "softtech-checker-box mx-7 my-5 text-slate-700" : "text-ibm-gray-90 mb-3"}`}
                    style={{ padding: introPad, backgroundColor: isSoftTech ? "var(--soft-intro-bg)" : `${colors.headBg}0a` }}
                  >
                    <EditableMath value={ex.intro} onChange={(v) => updateExo(i, "intro", v)} isEditingGlobal={editMode} tagName="div" className="text-center font-bold" />
                  </div>
                )}
                {visibleQuestions(ex.questions).length > 0 && (
                  <table className={getTableClass(gridStyle)} style={tableStyle}>
                    {renderColgroup(false)}
                    <thead>
                      <tr className="border-b" style={getHeaderTrStyle(gridStyle, colors)}>
                        {visibleCols.map((c, colIdx) => (
                          <th key={c} className={getThClass(gridStyle, colIdx === visibleCols.length - 1)} style={{ color: colors.head }}>
                            <EditableMath
                              value={settings.colLabels?.[c] || COL_META[c]}
                              onChange={(v) => updateColLabel(c, v)}
                              isEditingGlobal={editMode}
                            />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleQuestions(ex.questions).map(({ q, originalIndex }, displayIndex) =>
                        q.note ? (
                          <tr key={originalIndex} className="print-note-row italic text-[0.9em] text-ibm-gray-80" style={{ backgroundColor: `${colors.accent}12` }}>
                            <EditableMath
                              tagName="td"
                              colSpan={visibleCols.length}
                              className={`${gridStyle !== "minimalist" && gridStyle !== "editorial" ? "border border-ibm-gray-20" : "border-b border-ibm-gray-20/50"}`}
                              style={{ padding: cellPad }}
                              value={q.note}
                              onChange={(v) => updateQuestion(i, originalIndex, "note", v)}
                              isEditingGlobal={editMode}
                            />
                          </tr>
                        ) : (
                          <tr key={originalIndex} className={questionRowClass} style={{ backgroundColor: colors.zebraOn && displayIndex % 2 === 1 ? `${colors.zebra}2F` : "transparent" }}>
                            {renderQuestionCells(ex, i, q, originalIndex)}
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className={`print-fused-wrapper ${isSoftTech ? "softtech-fused bg-[var(--soft-paper-bg)] overflow-hidden" : "rounded-sm overflow-hidden"}`}>
            <table className={getTableClass(gridStyle)} style={tableStyle}>
              {renderColgroup(true)}
              <thead>
                <tr className="border-b" style={getHeaderTrStyle(gridStyle, colors)}>
                  <th className={getThClass(gridStyle, false)}></th>
                  {visibleCols.map((c, colIdx) => (
                    <th key={c} className={getThClass(gridStyle, colIdx === visibleCols.length - 1)} style={{ color: colors.head }}>
                      <EditableMath
                        value={settings.colLabels?.[c] || COL_META[c]}
                        onChange={(v) => updateColLabel(c, v)}
                        isEditingGlobal={editMode}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              {data.exercices.map((ex, i) => {
                const qs = visibleQuestions(ex.questions);
                if (!ex.intro && qs.length === 0) return null;
                const rowSpan = qs.length + (ex.intro ? 1 : 0) || 1;
                return (
                  <tbody key={i}>
                    {ex.intro && (
                      <tr style={{ backgroundColor: `${colors.headBg}10` }}>
                        {renderFusedSide(ex, i, rowSpan)}
                        <EditableMath
                          tagName="td"
                          colSpan={visibleCols.length}
                          className={`print-intro border-b text-[1.08em] font-bold text-center ${isSoftTech ? "softtech-checker-box border-[var(--soft-grid)] text-slate-700" : "border-ibm-gray-20/40 text-ibm-gray-90"}`}
                          style={{ padding: isSoftTech ? introPad : cellPad, backgroundColor: isSoftTech ? "var(--soft-intro-bg)" : `${colors.headBg}03` }}
                          value={ex.intro}
                          onChange={(v) => updateExo(i, "intro", v)}
                          isEditingGlobal={editMode}
                        />
                      </tr>
                    )}
                    {qs.map(({ q, originalIndex }, displayIndex) => (
                      <tr key={originalIndex} className={questionRowClass} style={{ backgroundColor: colors.zebraOn && displayIndex % 2 === 1 ? `${colors.zebra}2F` : "transparent" }}>
                        {!ex.intro && displayIndex === 0 && renderFusedSide(ex, i, rowSpan)}
                        {q.note ? (
                          <EditableMath
                            tagName="td"
                            colSpan={visibleCols.length}
                            className="print-note-row italic text-[0.9em] text-ibm-gray-80 border-b border-ibm-gray-20/45"
                            style={{ padding: cellPad, backgroundColor: `${colors.accent}0a` }}
                            value={q.note}
                            onChange={(v) => updateQuestion(i, originalIndex, "note", v)}
                            isEditingGlobal={editMode}
                          />
                        ) : (
                          renderQuestionCells(ex, i, q, originalIndex)
                        )}
                      </tr>
                    ))}
                  </tbody>
                );
              })}
            </table>
          </div>
        )}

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
