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

/** Encart « Remarques & conseils de correction ». */
export function AdviceSection({ data, colors, editMode, onChange }: AdviceSectionProps) {
  const conseils = data.conseils;
  if (!conseils) return null;

  const patch = (c: NonNullable<ExamData["conseils"]>) => onChange({ ...data, conseils: c });

  return (
    <div
      className="mt-8 border border-ibm-gray-20 rounded-sm p-5 break-inside-avoid shadow-sm text-[0.95em]"
      style={{ backgroundColor: `${colors.accent}08` }}
    >
      <h3 className="font-serif text-lg font-semibold mb-3 border-b border-ibm-gray-20 pb-2" style={{ color: colors.head }}>
        <EditableMath
          value={conseils.titre || "Remarques & conseils"}
          onChange={(v) => patch({ ...conseils, titre: v })}
          isEditingGlobal={editMode}
        />
      </h3>

      {conseils.blocs?.map((b, i) => (
        <div key={i} className="mb-3">
          <strong className="mr-2" style={{ color: colors.accent }}>
            <EditableMath value={b.t} isEditingGlobal={editMode} onChange={(v) => {
              const blocs = [...(conseils.blocs || [])];
              blocs[i] = { ...blocs[i], t: v };
              patch({ ...conseils, blocs });
            }} />.
          </strong>
          <span className="text-ibm-gray-90">
            <EditableMath value={b.c} isEditingGlobal={editMode} onChange={(v) => {
              const blocs = [...(conseils.blocs || [])];
              blocs[i] = { ...blocs[i], c: v };
              patch({ ...conseils, blocs });
            }} />
          </span>
        </div>
      ))}

      {conseils.erreurs && conseils.erreurs.length > 0 && (
        <div className="mb-3">
          <strong className="block mb-1" style={{ color: colors.head }}>Erreurs classiques.</strong>
          <ul className="list-disc pl-5 space-y-1 text-ibm-gray-90">
            {conseils.erreurs.map((e, i) => (
              <li key={i}>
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
        <div className="mt-3 bg-white p-3 border border-ibm-gray-20 rounded-sm text-ibm-gray-90 text-sm">
          <strong className="mr-2" style={{ color: colors.head }}>Stratégie chrono.</strong>
          <EditableMath value={conseils.strategie} isEditingGlobal={editMode} onChange={(v) => patch({ ...conseils, strategie: v })} />
        </div>
      )}
    </div>
  );
}
