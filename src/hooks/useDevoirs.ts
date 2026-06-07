import { useCallback, useEffect, useState } from "react";
import { Devoir, ExamData } from "../types";
import { STORAGE_KEY } from "../config/presets";
import { initialData } from "../data";

const uid = () => `dev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const today = () => new Date().toLocaleDateString("fr-FR");

export function stripUnsupportedSections(data: any): ExamData {
  if (!data || typeof data !== "object") return { exercices: [] };
  const { conseils, ...clean } = data;
  return {
    ...clean,
    exercices: Array.isArray(clean.exercices) ? clean.exercices : [],
  } as ExamData;
}

function sanitizeDevoir(devoir: Devoir): Devoir {
  return { ...devoir, data: stripUnsupportedSections(devoir.data) };
}

/** Normalise une entrée importée (devoir complet ou ExamData brut) en Devoir. */
function coerceDevoir(item: any, idx = 0): Devoir | null {
  if (!item || typeof item !== "object") return null;
  if (item.data && Array.isArray(item.data.exercices)) {
    return {
      id: item.id || uid(),
      name: item.name || item.data.examen || `Devoir ${idx + 1}`,
      tech: item.tech || "Sciences",
      createdAt: item.createdAt || today(),
      data: stripUnsupportedSections(item.data),
    };
  }
  if (Array.isArray(item.exercices)) {
    return {
      id: uid(),
      name: item.examen || `Devoir ${idx + 1}`,
      tech: "Sciences",
      createdAt: today(),
      data: stripUnsupportedSections(item),
    };
  }
  return null;
}

export function resolveImportedData(parsed: any): Devoir[] {
  if (Array.isArray(parsed)) {
    return parsed.map((it, i) => coerceDevoir(it, i)).filter(Boolean) as Devoir[];
  }
  const single = coerceDevoir(parsed);
  return single ? [single] : [];
}

export function useDevoirs() {
  const [devoirs, setDevoirs] = useState<Devoir[]>([]);

  const saveDevoirs = useCallback((next: Devoir[]) => {
    const clean = next.map(sanitizeDevoir);
    setDevoirs(clean);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  }, []);

  // Chargement initial + amorçage d'un devoir par défaut.
  useEffect(() => {
    let list: Devoir[] = [];
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) list = parsed.map(sanitizeDevoir);
      } catch (e) {
        console.error("Failed to parse devoirs", e);
      }
    }
    if (list.length === 0) {
      list = [{
        id: "dev_default_bac_2026",
        name: "Baccalauréat National 2026",
        tech: "Mathématiques",
        createdAt: today(),
        data: initialData,
      }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setDevoirs(list);
  }, []);

  const updateDevoir = useCallback((id: string, patch: Partial<Devoir>) => {
    setDevoirs(prev => {
      const next = prev.map(d => sanitizeDevoir(d.id === id ? { ...d, ...patch } : d));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { devoirs, setDevoirs, saveDevoirs, updateDevoir };
}

export { uid, today };
