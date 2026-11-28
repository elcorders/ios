import { useEffect, useRef, useState } from 'react';
import { ContentFrame } from '../../../components/ContentFrame';
import type { CmHandle } from './cmEditor';

export const PREVIEW_DELAY_MS = 600;

interface Props {
  /** Text to start from. A new `key` on this component starts over from a new text. */
  initial: string;
  onChange: (text: string) => void;
}

/** HTML source (CodeMirror 6, loaded on demand) beside a live preview of the same text. */
export function AdvancedEditor({ initial, onChange }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const cm = useRef<CmHandle | null>(null);
  const latest = useRef(initial);
  const [wrap, setWrap] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState(initial);
  const timer = useRef<number | undefined>(undefined);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    let dead = false;
    void import('./cmEditor').then(
      (m) => {
        if (dead || !host.current) return;
        cm.current = m.mountEditor(host.current, latest.current, wrap, (text) => {
          latest.current = text;
          onChangeRef.current(text);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setPreview(text), PREVIEW_DELAY_MS);
        });
        setLoaded(true);
      },
      () => !dead && setFailed(true),
    );
    return () => {
      dead = true;
      cm.current?.destroy();
      cm.current = null;
      window.clearTimeout(timer.current);
    };
  }, [wrap]);

  return (
    <div className="editor-advanced">
      <div className="editor-code">
        <div className="editor-code-bar">
          <button type="button" onClick={() => cm.current?.find()} disabled={!loaded}>Find / replace</button>
          <label className="editor-wrap">
            <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />
            <span>Wrap lines</span>
          </label>
        </div>
        {!loaded && !failed ? <p role="status">Loading the code editor…</p> : null}
        {failed ? <p role="alert" className="error">The code editor could not be loaded. Check your connection and reload.</p> : null}
        <div ref={host} className="editor-cm" />
      </div>
      <div className="editor-live">
        <ContentFrame html={preview} title="Live preview" fill />
      </div>
    </div>
  );
}
