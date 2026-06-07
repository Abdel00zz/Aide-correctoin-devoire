import React, { useEffect, useRef, useState } from "react";

interface EditableMathProps {
  value: string;
  onChange: (newVal: string) => void;
  isEditingGlobal: boolean;
  tagName?: any;
  className?: string;
  colSpan?: number;
  style?: React.CSSProperties;
  key?: any;
  isAnswer?: boolean;
}

export function EditableMath({
  value = "",
  onChange,
  isEditingGlobal,
  tagName: Tag = "span",
  className = "",
  colSpan,
  style,
  isAnswer,
}: EditableMathProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (isEditing || !containerRef.current) return;
    const el = containerRef.current;

    // Échappe le HTML, puis transforme les jetons spécifiques (coches ✓).
    const escaped = value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    let html = escaped.replace(
      /✓/g,
      '<span class="inline-flex items-center justify-center bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 px-1 py-0.5 rounded-sm text-[10.5px] font-sans font-bold ml-1 select-none whitespace-nowrap">✓</span>'
    );

    if (isAnswer) {
      html = html.replace(
        /\*\*([^*]+)\*\*/g,
        '<strong style="color: #dc2626;" class="text-red-600 font-extrabold">$1</strong>'
      );
    }

    el.innerHTML = html;

    // KaTeX (auto-render) peut être chargé après ce composant : on tente le
    // rendu et, si la lib n'est pas prête, on réessaie de façon bornée et
    // annulable. Toute erreur de rendu est isolée pour ne jamais casser l'UI.
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tryRender = (attempt: number) => {
      if (cancelled || !containerRef.current) return;
      // @ts-ignore - fournie par le script auto-render de KaTeX
      const renderMathInElement = window.renderMathInElement;
      if (typeof renderMathInElement === "function") {
        try {
          renderMathInElement(containerRef.current, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false },
            ],
            throwOnError: false,
          });
        } catch {
          /* rendu math ignoré : le texte source reste lisible tel quel */
        }
        return;
      }
      if (attempt < 20) {
        timer = setTimeout(() => tryRender(attempt + 1), 150);
      }
    };

    tryRender(0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [value, isEditing, isAnswer]);

  const commit = () => {
    setIsEditing(false);
    if (draft !== value) {
      onChange(draft);
    }
  };

  if (isEditing && isEditingGlobal) {
    return (
      <Tag colSpan={colSpan} className={className} style={style}>
        <textarea
          autoFocus
          className="w-full bg-white text-ibm-gray-90 p-1 border border-ibm-blue outline-none resize-y min-h-[36px] font-mono text-sm leading-relaxed shadow-sm rounded-sm"
          value={draft}
          onBlur={commit}
          onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              commit();
            }
            if (e.key === "Escape") {
              setIsEditing(false);
              setDraft(value);
            }
          }}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDraft(e.target.value)}
        />
      </Tag>
    );
  }

  return (
    // @ts-ignore
    <Tag
      colSpan={colSpan}
      className={`${className} ${
        isEditingGlobal
          ? "cursor-text hover:bg-ibm-blue/10 hover:ring-1 hover:ring-ibm-blue/50 transition-colors rounded-sm"
          : ""
      }`}
      onDoubleClick={(e: React.MouseEvent) => {
        if (isEditingGlobal) {
          e.stopPropagation();
          setIsEditing(true);
        }
      }}
      ref={containerRef}
      style={style}
    />
  );
}
