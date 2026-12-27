import React, { useEffect, useRef, useState } from 'react';
import { Compartment, EditorState, RangeSetBuilder } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  drawSelection,
  gutter,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  HighlightStyle,
  StreamLanguage,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { tags } from '@lezer/highlight';
import type { LanguageId } from '../../types';

interface CodeEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  language: LanguageId;
  ariaLabel: string;
  minHeight?: string;
  readOnly?: boolean;
  errorLine?: number | null; // 1-indexed offending line for coral gutter dot
  onRunShortcut?: () => void;
  onSubmitShortcut?: () => void;
  showControlsBar?: boolean;
  className?: string;
}

const axiomHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.modifier], color: 'var(--syn-keyword)', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--syn-string)' },
  { tag: [tags.number, tags.bool, tags.atom], color: 'var(--syn-number)' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: 'var(--syn-type)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: 'var(--syn-func)' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: tags.operator, color: 'var(--syn-operator)' },
  { tag: tags.punctuation, color: 'var(--ink-secondary)' },
]);

class ErrorDotMarker extends GutterMarker {
  toDOM() {
    const dot = document.createElement('span');
    dot.className = 'cm-error-gutter-dot';
    dot.title = 'Error on this line';
    return dot;
  }
}

const errorDotMarker = new ErrorDotMarker();

function buildErrorLineExtension(errorLine: number | null | undefined) {
  if (!errorLine || errorLine < 1) return [];
  const lineDeco = Decoration.line({ class: 'cm-error-line' });
  return [
    EditorView.decorations.compute(['doc'], (state) => {
      if (errorLine > state.doc.lines) return Decoration.none;
      const line = state.doc.line(errorLine);
      const builder = new RangeSetBuilder<Decoration>();
      builder.add(line.from, line.from, lineDeco);
      return builder.finish();
    }),
    gutter({
      class: 'cm-error-gutter',
      markers: (view) => {
        if (errorLine > view.state.doc.lines) return new RangeSetBuilder<GutterMarker>().finish();
        const line = view.state.doc.line(errorLine);
        const builder = new RangeSetBuilder<GutterMarker>();
        builder.add(line.from, line.from, errorDotMarker);
        return builder.finish();
      },
    }),
  ];
}

function getLanguageExtension(lang: LanguageId) {
  if (lang === 'python') return python();
  if (lang === 'c') return cpp();
  return StreamLanguage.define(csharp);
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  ariaLabel,
  minHeight = '320px',
  readOnly = false,
  errorLine = null,
  onRunShortcut,
  onSubmitShortcut,
  showControlsBar = true,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const langCompartmentRef = useRef(new Compartment());
  const tabCompartmentRef = useRef(new Compartment());
  const readOnlyCompartmentRef = useRef(new Compartment());
  const wrapCompartmentRef = useRef(new Compartment());
  const errorCompartmentRef = useRef(new Compartment());

  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);
  const onSubmitRef = useRef(onSubmitShortcut);
  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;
  onSubmitRef.current = onSubmitShortcut;

  // Standard IDE ergonomics (Tab indents; Esc releases focus trap for WCAG 2.1.2)
  const [tabIndents, setTabIndents] = useState(true);
  const [ligatures, setLigatures] = useState(false);
  // Wrap long boilerplate cleanly by default so no code clips off-screen
  const [softWrap, setSoftWrap] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const customShortcuts = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          if (onRunRef.current) {
            onRunRef.current();
            return true;
          }
          return false;
        },
      },
      {
        key: 'Mod-Shift-Enter',
        run: () => {
          if (onSubmitRef.current) {
            onSubmitRef.current();
            return true;
          }
          return false;
        },
      },
      {
        key: 'Escape',
        run: (view) => {
          // Move keyboard focus safely out of editor (WCAG 2.1.2) without permanently breaking Tab indentation
          view.contentDOM.blur();
          host.focus?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        syntaxHighlighting(axiomHighlightStyle),
        wrapCompartmentRef.current.of(softWrap ? EditorView.lineWrapping : []),
        errorCompartmentRef.current.of(buildErrorLineExtension(errorLine)),
        EditorView.contentAttributes.of({
          'aria-label': ariaLabel,
          'data-testid': 'codemirror-content',
        }),
        langCompartmentRef.current.of(getLanguageExtension(language)),
        tabCompartmentRef.current.of(tabIndents ? keymap.of([indentWithTab]) : []),
        readOnlyCompartmentRef.current.of(EditorState.readOnly.of(readOnly)),
        customShortcuts,
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': { minHeight },
          '.cm-content': { padding: '12px 0' },
          '.cm-line': { padding: '0 14px' },
        }),
      ],
    });

    const view = new EditorView({ state, parent: host });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Mount once per container; reactive updates flow through compartments below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartmentRef.current.reconfigure(getLanguageExtension(language)),
    });
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: tabCompartmentRef.current.reconfigure(tabIndents ? keymap.of([indentWithTab]) : []),
    });
  }, [tabIndents]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapCompartmentRef.current.reconfigure(softWrap ? EditorView.lineWrapping : []),
    });
  }, [softWrap]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: errorCompartmentRef.current.reconfigure(buildErrorLineExtension(errorLine)),
    });
  }, [errorLine]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartmentRef.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  return (
    <div
      className={`axiom-cm-wrapper flex flex-col overflow-hidden rounded-[var(--radius-inner)] border-2 border-[var(--comic-ink)] bg-[var(--syn-bg)] ${
        ligatures ? 'cm-ligatures' : ''
      } ${className}`}
    >
      <div ref={hostRef} tabIndex={-1} className="flex-1 min-h-0 overflow-auto focus:outline-none" />
      {showControlsBar && (
        <details className="border-t border-[var(--border-subtle)] bg-[var(--surface-well)] text-[11px] text-[var(--ink-muted)]">
          <summary className="px-3 py-1.5 cursor-pointer select-none flex items-center justify-between hover:text-[var(--ink-primary)] transition-colors">
            <span>Editor options (Wrap · Tab · Ligatures)</span>
            <span className="font-mono text-[10px]">
              {tabIndents ? 'Esc+Tab to exit' : 'Tab moves focus'}
            </span>
          </summary>
          <div className="flex flex-wrap items-center gap-1.5 px-3 pb-2.5 pt-1">
            <button
              type="button"
              onClick={() => setSoftWrap((v) => !v)}
              aria-pressed={softWrap}
              className={`px-2 py-1 rounded-[var(--radius-chip)] border text-[11px] font-medium transition-colors min-h-[28px] ${
                softWrap
                  ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
              }`}
            >
              Soft Wrap: {softWrap ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setTabIndents((v) => !v)}
              aria-pressed={tabIndents}
              className={`px-2 py-1 rounded-[var(--radius-chip)] border text-[11px] font-medium transition-colors min-h-[28px] ${
                tabIndents
                  ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
              }`}
            >
              Tab Indent: {tabIndents ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setLigatures((v) => !v)}
              aria-pressed={ligatures}
              className={`px-2 py-1 rounded-[var(--radius-chip)] border text-[11px] font-medium transition-colors min-h-[28px] ${
                ligatures
                  ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
              }`}
            >
              Ligatures: {ligatures ? 'On' : 'Off'}
            </button>
          </div>
        </details>
      )}
    </div>
  );
};
