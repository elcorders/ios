import { basicSetup, EditorView } from 'codemirror';
import { html } from '@codemirror/lang-html';
import { openSearchPanel } from '@codemirror/search';

/** The only module that imports CodeMirror: loaded with a dynamic import, so it stays in the editor chunk. */
export interface CmHandle {
  getText: () => string;
  /** Open the find / replace panel (also Ctrl+F / Cmd+F inside the editor). */
  find: () => void;
  destroy: () => void;
}

export function mountEditor(parent: HTMLElement, text: string, wrap: boolean, onChange: (text: string) => void): CmHandle {
  const view = new EditorView({
    doc: text,
    parent,
    extensions: [
      basicSetup,
      html(),
      ...(wrap ? [EditorView.lineWrapping] : []),
      EditorView.contentAttributes.of({ 'aria-label': 'HTML source', spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) onChange(u.state.doc.toString());
      }),
    ],
  });
  return {
    getText: () => view.state.doc.toString(),
    find: () => {
      view.focus();
      openSearchPanel(view);
    },
    destroy: () => view.destroy(),
  };
}
