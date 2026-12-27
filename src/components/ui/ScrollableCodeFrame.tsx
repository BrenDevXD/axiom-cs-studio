import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WrapText } from 'lucide-react';
import { PointerMascot } from './PointerMascot';

export interface CodeHintAnchor {
  lineIndex: number; // 0-based
  question: string;
}

interface ScrollableCodeFrameProps {
  lines: string[];
  label?: string;
  highlightedLine?: number;
  hintAnchor?: CodeHintAnchor | null;
  defaultWrapped?: boolean;
  className?: string;
  headerRight?: React.ReactNode;
}

const TOKEN_RE =
  /(#.*$|\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:def|return|while|for|in|if|elif|else|and|or|not|class|import|from|yield|None|True|False|int|void|char|bool|float|double|const|struct|sizeof|static|public|private|var|async|await|foreach|new|using|namespace|Span|IEnumerable|range|len|print)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\()|(?:==|!=|<=|>=|\+=|-=|->|=|\+|-|<|>))/g;

function highlightCodeLine(line: string): React.ReactNode {
  if (!line) return ' ';
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(line.slice(lastIdx, match.index));
    }
    const tok = match[0];
    let colorVar = 'var(--ink-primary)';
    let extraClass = '';

    if (tok.startsWith('#') || tok.startsWith('//')) {
      colorVar = 'var(--syn-comment)';
      extraClass = 'italic';
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      colorVar = 'var(--syn-string)';
      extraClass = 'font-medium';
    } else if (/^\d/.test(tok)) {
      colorVar = 'var(--syn-number)';
      extraClass = 'font-bold';
    } else if (/^(?:==|!=|<=|>=|\+=|-=|->|=|\+|-|<|>)$/.test(tok)) {
      colorVar = 'var(--syn-operator)';
      extraClass = 'font-semibold';
    } else if (/^(?:Span|IEnumerable|int|void|char|bool|float|double|struct)$/.test(tok)) {
      colorVar = 'var(--syn-type)';
      extraClass = 'font-bold';
    } else if (
      /^(?:def|return|while|for|in|if|elif|else|and|or|not|class|import|from|yield|None|True|False|const|sizeof|static|public|private|var|async|await|foreach|new|using|namespace)$/.test(
        tok
      )
    ) {
      colorVar = 'var(--syn-keyword)';
      extraClass = 'font-bold';
    } else {
      colorVar = 'var(--syn-func)';
      extraClass = 'font-semibold';
    }

    parts.push(
      <span key={`${match.index}-${tok}`} style={{ color: colorVar }} className={extraClass}>
        {tok}
      </span>
    );
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < line.length) {
    parts.push(line.slice(lastIdx));
  }
  return parts;
}

/**
 * Reusable read-only code frame with:
 * - IDE-grade syntax highlighting using semantic CSS tokens
 * - Sticky left line-number gutter
 * - Dynamic left/right gradient fade masks signaling horizontal overflow
 * - Accessible Wrap toggle button (aria-pressed)
 * - Optional highlighted active execution line and inline Socratic hint anchor
 */
export const ScrollableCodeFrame: React.FC<ScrollableCodeFrameProps> = ({
  lines,
  label,
  highlightedLine,
  hintAnchor,
  defaultWrapped = true,
  className = '',
  headerRight,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [wrapped, setWrapped] = useState(defaultWrapped);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  const updateFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el || wrapped) {
      setFadeLeft(false);
      setFadeRight(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFadeLeft(el.scrollLeft > 4);
    setFadeRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, [wrapped]);

  useEffect(() => {
    updateFades();
    const el = scrollRef.current;
    if (!el) return;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateFades) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateFades);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateFades);
    };
  }, [lines, updateFades]);

  return (
    <div
      className={`rounded-[var(--radius-inner)] border-2 border-[var(--comic-ink)] bg-[var(--syn-bg)] overflow-hidden ${className}`}
    >
      {/* Frame Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)]">
        <span className="inline-flex items-center gap-2 text-[11px] font-mono text-[var(--ink-secondary)] font-semibold truncate">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--track-accent, var(--accent-solid))' }}
            aria-hidden="true"
          />
          <span className="truncate">{label || 'Code'}</span>
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {headerRight}
          <button
            type="button"
            onClick={() => setWrapped((w) => !w)}
            aria-pressed={wrapped}
            aria-label={wrapped ? 'Disable line wrapping' : 'Enable line wrapping'}
            className={`min-h-[28px] min-w-[28px] px-2 rounded-[var(--radius-chip)] border text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${
              wrapped
                ? 'bg-[var(--track-tint,var(--accent-tint))] border-[var(--track-border,var(--accent-border))] text-[var(--track-text,var(--accent-text))]'
                : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <WrapText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Wrap</span>
          </button>
        </div>
      </div>

      {/* Scrollable Code Viewport with Dynamic Edge Fade Masks */}
      <div className="relative">
        {fadeLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-[34px] w-7 z-20"
            style={{
              background: 'linear-gradient(to right, var(--syn-bg), transparent)',
            }}
          />
        )}
        {fadeRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 right-0 w-9 z-20"
            style={{
              background: 'linear-gradient(to left, var(--syn-bg) 15%, transparent)',
            }}
          />
        )}

        <div
          ref={scrollRef}
          onScroll={updateFades}
          tabIndex={0}
          role="region"
          aria-label={label ? `${label} source code` : 'Source code'}
          className="overflow-x-auto py-2"
        >
          <div className={wrapped ? 'w-full' : 'min-w-full w-max'}>
            {lines.map((line, i) => {
              const isCurrent = highlightedLine === i;
              const isHintLine = hintAnchor?.lineIndex === i;

              return (
                <React.Fragment key={i}>
                  <div
                    className={`flex items-stretch font-mono text-[length:var(--text-xs)] leading-relaxed ${
                      isCurrent
                        ? 'bg-[var(--track-tint,var(--syn-active-line))] text-[var(--ink-primary)] font-semibold'
                        : isHintLine
                          ? 'bg-[var(--status-warning-tint)] text-[var(--ink-primary)]'
                          : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`sticky left-0 z-10 w-[34px] shrink-0 select-none text-right pr-2.5 py-0.5 tabular-nums border-r border-[var(--border-subtle)] ${
                        isCurrent
                          ? 'bg-[var(--syn-gutter-bg)] text-[var(--track-text,var(--accent-text))] border-l-[3px] border-l-[var(--track-accent,var(--accent-solid))]'
                          : isHintLine
                            ? 'bg-[var(--syn-gutter-bg)] text-[var(--status-warning-text)] border-l-[3px] border-l-[var(--color-xp)]'
                            : 'bg-[var(--syn-gutter-bg)] text-[var(--ink-muted)] border-l-[3px] border-l-transparent'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <code
                      style={
                        wrapped
                          ? {
                              paddingLeft: `${12 + Math.min(16, (line.match(/^(\s*)/)?.[1].length ?? 0) + 2) * 7}px`,
                              textIndent: `-${Math.min(16, (line.match(/^(\s*)/)?.[1].length ?? 0) + 2) * 7}px`,
                            }
                          : undefined
                      }
                      className={`px-3 py-0.5 block min-w-0 flex-1 ${
                        wrapped ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                      }`}
                    >
                      {highlightCodeLine(line)}
                    </code>
                  </div>

                  {/* Contextual Inline Socratic Hint Anchored Directly Below Offending Line */}
                  {isHintLine && hintAnchor && (
                    <div
                      role="note"
                      className="mx-3 my-1.5 p-3 rounded-[var(--radius-control)] bg-[var(--status-warning-tint)] border border-[var(--color-xp)] flex items-start gap-2.5 max-w-[min(560px,calc(100vw-4rem))]"
                    >
                      <PointerMascot name="i" state="look" lookDirection="up" size={32} />
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-semibold text-[var(--status-warning-text)]">
                          Socratic Hint · Line {i + 1}
                        </div>
                        <p className="text-[length:var(--text-xs)] text-[var(--ink-primary)] font-sans leading-relaxed whitespace-normal">
                          {hintAnchor.question}
                        </p>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
