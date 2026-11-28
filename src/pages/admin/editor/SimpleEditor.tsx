import { useEffect, useMemo, useRef, useState } from 'react';
import { buildSrcDoc, CONTENT_SANDBOX } from '../../../components/ContentFrame';
import { parseEditMessage, withEditBridge } from './editBridge';
import { applyEdits, scanEditable } from './sourceEdit';
import { sanitizeInline } from './sanitizeInline';

interface Props {
  /** The text the frame is built from. Keep it stable while editing: a new value rebuilds the frame. */
  base: string;
  /** Called with the whole updated source after each accepted edit. */
  onChange: (source: string) => void;
}

/**
 * Click-to-edit view. The page runs in the sandboxed frame (scripts on, no same-origin); the app only
 * accepts the bridge's postMessage from that frame and writes the sanitised text back into `source`.
 */
export function SimpleEditor({ base, onChange }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const scanned = useMemo(() => scanEditable(base), [base]);
  const srcDoc = useMemo(() => withEditBridge(buildSrcDoc(scanned.tagged)), [scanned.tagged]);
  const edits = useRef(new Map<number, string>());
  const [ready, setReady] = useState(false);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    edits.current = new Map();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the new frame starts out not ready
    setReady(false);
  }, [scanned]);

  useEffect(() => {
    const ids = new Set(scanned.spans.map((s) => s.id));
    const textOf = new Map(scanned.spans.map((s) => [s.id, s.text]));
    function onMessage(e: MessageEvent) {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = parseEditMessage(e.data, ids);
      if (!m) return;
      if (m.op === 'ready') return setReady(true);
      const html = sanitizeInline(m.html);
      if (html === textOf.get(m.id)) edits.current.delete(m.id);
      else edits.current.set(m.id, html);
      onChangeRef.current(applyEdits(base, scanned.spans, edits.current));
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [scanned, base]);

  return (
    <div className="editor-simple">
      <p className="editor-hint" role="note">
        Click a piece of text in the page to type in it. Text drawn by the page&apos;s scripts can only be changed in Advanced.
        {scanned.spans.length === 0 ? ' This page has no text blocks that can be edited here; use Advanced.' : ''}
      </p>
      <iframe
        ref={frame}
        className="editor-frame"
        title="Page editor"
        sandbox={CONTENT_SANDBOX}
        srcDoc={srcDoc}
        data-ready={ready ? 'true' : 'false'}
      />
    </div>
  );
}
