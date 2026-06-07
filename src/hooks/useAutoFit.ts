import type React from "react";
import { useCallback, useState } from "react";
import { Settings } from "../types";
import { DENSITY_MAP } from "../config/presets";

const px = (mm: number) => (mm * 96) / 25.4;

/**
 * Ajustement automatique : applique une densité forte puis calcule une échelle
 * pour faire tenir l'aperçu sur le nombre de pages cible.
 */
export function useAutoFit(
  settings: Settings,
  setSettings: React.Dispatch<React.SetStateAction<Settings>>,
) {
  const [fitScale, setFitScale] = useState(1);
  const [isFitted, setIsFitted] = useState(false);
  const [scaleStatus, setScaleStatus] = useState("");

  const autoFit = useCallback((targetPages: number) => {
    const profile = targetPages === 1 ? DENSITY_MAP.ultra : DENSITY_MAP.dense;
    setSettings(prev => ({
      ...prev,
      fuse: true,
      typography: { ...prev.typography, density: targetPages === 1 ? "ultra" : "dense", ...profile },
    }));

    setIsFitted(true);
    setScaleStatus("Calcul de l'ajustement auto…");

    setTimeout(() => {
      const sheet = document.querySelector(".sheet-container") as HTMLElement | null;
      if (!sheet) {
        setScaleStatus("Aperçu introuvable");
        return;
      }
      const landscape = settings.orientation === "landscape";
      const pageH = landscape ? 210 : 297;
      const pageW = landscape ? 297 : 210;
      const margin = settings.typography.pageMargin || 10;

      const usableWidth = px(pageW) - 2 * px(margin);
      const usableHeight = (px(pageH) - 2 * px(margin)) * targetPages;

      const natH = sheet.scrollHeight;
      const natW = sheet.scrollWidth || sheet.offsetWidth;

      let scale = Math.min(usableWidth / natW, usableHeight / natH, 1);
      const safety = targetPages === 1 ? 0.97 : 0.9;
      scale = Math.max(0.4, scale * safety);

      setFitScale(parseFloat(scale.toFixed(4)));
      setScaleStatus(`Ajusté sur ${targetPages} page(s) · échelle ${Math.round(scale * 100)}%`);
    }, 150);
  }, [settings.orientation, settings.typography.pageMargin, setSettings]);

  const resetFit = useCallback(() => {
    setIsFitted(false);
    setScaleStatus("");
    setFitScale(1);
  }, []);

  return { fitScale, isFitted, scaleStatus, autoFit, resetFit };
}
