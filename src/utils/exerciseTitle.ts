/**
 * Analyse un titre d'exercice pour en extraire un badge ("Exercice N" /
 * "Problème N") et le libellé descriptif restant.
 *
 * Exemples :
 *   "Exercice 1 — Géométrie"      → { kind: "exercice", number: "1", rest: "Géométrie" }
 *   "Exercice II : Suites"        → { kind: "exercice", number: "II", rest: "Suites" }
 *   "Problème — Étude de fonction" → { kind: "probleme", number: "", rest: "Étude de fonction" }
 *   "Partie A"                    → { kind: "none", number: "", rest: "Partie A" }
 */
export type TitleKind = "exercice" | "probleme" | "none";

export interface ParsedTitle {
  kind: TitleKind;
  number: string;
  rest: string;
}

const SEPARATORS = /^\s*[—–\-:.)·|]+\s*/;

export function parseExerciseTitle(raw: string | undefined): ParsedTitle {
  const titre = (raw || "").trim();

  // "Exercice 1", "Exercice I", "Ex. 3", "Exo 2"
  const exo = titre.match(/^(?:exercice|exo|ex\.?)\s*(?:n[°o]?\s*)?([0-9]+|[IVXLCDM]+|[A-Z])?\b/i);
  if (exo) {
    const number = (exo[1] || "").trim();
    const rest = titre.slice(exo[0].length).replace(SEPARATORS, "").trim();
    return { kind: "exercice", number, rest };
  }

  // "Problème 1", "Problème"
  const pb = titre.match(/^probl[eè]me\s*(?:n[°o]?\s*)?([0-9]+|[IVXLCDM]+|[A-Z])?\b/i);
  if (pb) {
    const number = (pb[1] || "").trim();
    const rest = titre.slice(pb[0].length).replace(SEPARATORS, "").trim();
    return { kind: "probleme", number, rest };
  }

  return { kind: "none", number: "", rest: titre };
}
