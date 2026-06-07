import React from "react";
import { ExamData } from "../../types";
import { DocColors } from "../../config/presets";
import { EditableMath } from "../EditableMath";

interface AdviceSectionProps {
  data: ExamData;
  colors: DocColors;
  editMode: boolean;
  onChange: (next: ExamData) => void;
}

/** Encart "mecanismes & conseils de correction". */
export function AdviceSection({ data, colors, editMode, onChange }: AdviceSectionProps) {
  const conseils = data.conseils;
  if (!conseils) return null;

  const patch = (c: NonNullable<ExamData["conseils"]>) => onChange({ ...data, conseils: c });

  return (
    <div
      className="mt-8 break-inside-avoid border border-ibm-gray-20 border-t-4 bg-white p-0 text-[0.95em] shadow-[0_2px_10px_rgba(22,22,22,0.06)]"
      style={{ borderTopColor: colors.accent }}
    >
      <div className="border-b border-ibm-gray-20 px-5 py-4.5" style={{ backgroundColor: colors.headBg }}>
        <h3 className="m-0 font-serif text-lg font-bold leading-tight" style={{ color: colors.head }}>
          <EditableMath
            value={conseils.titre || "Remarques & conseils"}
            onChange={(v) => patch({ ...conseils, titre: v })}
            isEditingGlobal={editMode}
          />
        </h3>
      </div>

      <div className="p-5">
        {conseils.blocs && conseils.blocs.length > 0 && (
          <div className="grid grid-cols-1 gap-2">
            {conseils.blocs.map((b, i) => (
              <div key={i} className="grid grid-cols-[2rem_1fr] gap-3 border-b border-ibm-gray-20/70 pb-2 last:border-b-0">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-sm font-mono text-[11px] font-bold text-white"
                  style={{ backgroundColor: colors.accent }}
                >
                  {i + 1}
                </span>
                <div className="leading-snug">
                  <strong className="mb-0.5 block font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: colors.head }}>
                    <EditableMath value={b.t} isEditingGlobal={editMode} onChange={(v) => {
                      const blocs = [...(conseils.blocs || [])];
                      blocs[i] = { ...blocs[i], t: v };
                      patch({ ...conseils, blocs });
                    }} />
                  </strong>
                  <span className="text-ibm-gray-90">
                    <EditableMath value={b.c} isEditingGlobal={editMode} onChange={(v) => {
                      const blocs = [...(conseils.blocs || [])];
                      blocs[i] = { ...blocs[i], c: v };
                      patch({ ...conseils, blocs });
                    }} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {conseils.erreurs && conseils.erreurs.length > 0 && (
          <div className="mt-4 border border-ibm-gray-20 bg-ibm-gray-10/60 p-3">
            <strong className="mb-2 block font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: colors.head }}>
              Erreurs classiques
            </strong>
            <ul className="grid grid-cols-1 gap-1.5 text-ibm-gray-90">
              {conseils.erreurs.map((e, i) => (
                <li key={i} className="grid grid-cols-[0.55rem_1fr] gap-2 leading-snug">
                  <span className="mt-[0.58em] h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                  <EditableMath value={e} isEditingGlobal={editMode} onChange={(v) => {
                    const erreurs = [...(conseils.erreurs || [])];
                    erreurs[i] = v;
                    patch({ ...conseils, erreurs });
                  }} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {conseils.strategie && (
          <div className="mt-4 border-l-4 bg-white p-3 text-sm text-ibm-gray-90 shadow-[inset_0_0_0_1px_#e0e0e0]" style={{ borderLeftColor: colors.head }}>
            <strong className="mr-2 font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: colors.head }}>
              Stratégie chrono.
            </strong>
            <EditableMath value={conseils.strategie} isEditingGlobal={editMode} onChange={(v) => patch({ ...conseils, strategie: v })} />
          </div>
        )}
      </div>
    </div>
  );
}
