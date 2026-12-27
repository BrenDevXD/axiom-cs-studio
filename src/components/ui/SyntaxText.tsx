import React from 'react';

type TokenKind = 'kw' | 'fn' | 'str' | 'num' | 'type' | 'op' | 'cmt' | 'plain';

const STYLE_MAP: Record<TokenKind, string> = {
  kw: 'syn-kw',
  fn: 'syn-fn',
  str: 'syn-str',
  num: 'syn-num',
  type: 'syn-type',
  op: 'syn-op',
  cmt: 'syn-cmt',
  plain: 'text-[var(--ink-primary)]',
};

export interface SyntaxSegment {
  text: string;
  kind?: TokenKind;
}

/**
 * Renders crisp multi-colored VS Code syntax text with consistent semantic grammar colors.
 */
export const SyntaxLine: React.FC<{
  segments: SyntaxSegment[];
  className?: string;
}> = ({ segments, className = '' }) => (
  <span className={className}>
    {segments.map((seg, i) => (
      <span key={i} className={STYLE_MAP[seg.kind ?? 'plain']}>
        {seg.text}
      </span>
    ))}
  </span>
);

// Strictly match real CS/code tokens (Big-O, languages, algorithm names, identifiers, literals, operators)
// Never rainbow-color ordinary English prose verbs or single lowercase letters!
const PROSE_TOKEN_RE =
  /(O\([^)]+\)|Span<T>|C#|\.NET|\b(?:Python|ISO C17|C17|LINQ|Quick Sort|Merge Sort|Insertion Sort|Binary Search|Two Pointers|Sliding Windows?|Dijkstra|BFS|DFS|Knapsack|FSRS-6|RAM|XP|API|IDE)\b|\b(?:arr|nums|target|pivot|lo|hi|mid|head|tail|prev|curr|dp|heap|stack|queue|deque)\b|\b\d+(?:\.\d+)?(?:%|ms|d|m|s|×)?\b|"[^"]+"|'[^']+'|\[[^\]]+\]|(?:→|←|≤|≥|==|!=|<=|>=|->|::))/g;

/**
 * Colorizes genuine CS & code tokens inside headings and concise technical statements
 * using our locked Tokyo Storm / Daylight Modern syntax grammar (WCAG AA+ >= 5.1:1).
 */
export const AutoSyntaxText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  PROSE_TOKEN_RE.lastIndex = 0;

  while ((match = PROSE_TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const tok = match[0];
    let cls = 'syn-fn';

    if (tok.startsWith('"') || tok.startsWith("'")) {
      cls = 'syn-str';
    } else if (/^\d/.test(tok) || (tok.startsWith('[') && tok.endsWith(']'))) {
      cls = 'syn-num';
    } else if (/^(?:→|←|≤|≥|==|!=|<=|>=|->|::)$/.test(tok)) {
      cls = 'syn-op';
    } else if (/^O\(/.test(tok)) {
      cls = 'syn-type';
    } else if (tok === 'Python') {
      cls = 'syn-num';
    } else if (tok === 'C#' || tok === '.NET' || tok === 'LINQ' || tok === 'Span<T>') {
      cls = 'syn-kw';
    } else if (
      /^(?:ISO C17|C17|Quick Sort|Merge Sort|Insertion Sort|Binary Search|Two Pointers|Sliding Windows?|Dijkstra|BFS|DFS|Knapsack|FSRS-6|RAM|XP|API|IDE)$/.test(
        tok
      )
    ) {
      cls = 'syn-type';
    } else {
      cls = 'syn-fn';
    }

    parts.push(
      <span key={`${match.index}-${tok}`} className={cls}>
        {tok}
      </span>
    );
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return <span className={className}>{parts}</span>;
};
