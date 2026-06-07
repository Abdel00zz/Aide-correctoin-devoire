export interface Question {
  q?: string;
  b?: string;
  tech?: string;
  ans?: string;
  note?: string;
}

export interface Exercise {
  titre: string;
  points?: number | string;
  intro?: string;
  questions: Question[];
}

export interface ConseilBloc {
  t: string;
  c: string;
}

export interface Conseil {
  titre?: string;
  blocs?: ConseilBloc[];
  erreurs?: string[];
  strategie?: string;
}

export interface ExamData {
  examen?: string;
  matiere?: string;
  session?: string;
  exercices: Exercise[];
  conseils?: Conseil;
}

export interface Devoir {
  id: string;
  name: string;
  tech: string;
  createdAt: string;
  data: ExamData;
}

export type ColKey = "q" | "b" | "tech" | "ans";

export interface Settings {
  show: Record<ColKey, boolean>;
  cols: ColKey[];
  colWidths: Record<ColKey, number>;
  fuse: boolean;
  editMode: boolean;
  typography: {
    density: "confort" | "compact" | "dense" | "ultra";
    docFs: number;
    baremeFs: number;
    rowPad: number;
    exoGap: number;
    pageMargin: number;
    introPad: number;
    compact: boolean;
  };
  orientation: "landscape" | "portrait";
  printTextMode: "color" | "bw";
}
