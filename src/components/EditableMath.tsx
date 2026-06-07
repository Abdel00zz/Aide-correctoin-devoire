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
}

export function EditableMath({
  value = "",
  onChange,
  isEditingGlobal,
  tagName: Tag = "span",
  className = "",
  colSpan,
  style,
}: EditableMathProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!isEditing && containerRef.current) {
      // Escape HTML, then replace specific tokens like checkmarks
      const escaped = value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      
      containerRef.current.innerHTML = escaped.replace(
        /✓/g,
        '<span class="inline-flex items-center justify-center bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 px-1 py-0.5 rounded-sm text-[10.5px] font-sans font-bold ml-1 select-none whitespace-nowrap">✓</span>'
      );
      
      // @ts-ignore
      if (window.renderMathInElement) {
        // @ts-ignore
        window.renderMathInElement(containerRef.current, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
        });
      } else {
        // Fallback retry
        setTimeout(() => {
          // @ts-ignore
          if (window.renderMathInElement && containerRef.current) {
            // @ts-ignore
            window.renderMathInElement(containerRef.current, {
              delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false },
              ],
              throwOnError: false,
            });
          }
        }, 300);
      }
    }
  }, [value, isEditing]);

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
