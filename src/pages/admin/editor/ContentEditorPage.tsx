import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useParams } from 'react-router-dom';
import { api } from '../../../api';
import type { AdminContentItem, ContentRevision, ContentRevisionBody, LibraryDetail } from '../../../api/types';
import { useAuth } from '../../../auth/AuthProvider';
import { ContentFrame } from '../../../components/ContentFrame';
import { Dialog } from '../Dialog';
import { contentError, FRAME_NAV_WARNING, hasFrameNavigation, statusLabel } from '../contentHelpers';
import { UpdatePrompt } from '../content/UpdatePrompt';
import { AdvancedEditor } from './AdvancedEditor';
import { HistoryPanel, revLabel } from './HistoryPanel';
import { SimpleEditor } from './SimpleEditor';
import './editor.css';

const KIND_LABEL = { tutorial: 'Tutorial', material: 'Class material', resource: 'Resource' } as const;
export const NOTE_MAX = 200;

type Dlg =
  | { type: 'save' }
  | { type: 'restore'; rev: ContentRevision }
  | { type: 'prompt'; detail: LibraryDetail; versionNo: number };

/** Admin › Content › Edit content (CONTRACT §S25). Admin only (the backend enforces it too). */
export function ContentEditorPage() {
  const { me } = useAuth();
  const { id } = useParams();
  if (!me?.is_admin) {
    return (
      <section className="card">
        <h1>Not allowed</h1>
        <p>This area is for admins only.</p>
      </section>
    );
  }
  return id ? <Editor key={id} id={id} /> : null;
}

function Editor({ id }: { id: string }) {
  const [item, setItem] = useState<AdminContentItem | null>(null);
  const [archived, setArchived] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const [simpleBase, setSimpleBase] = useState('');
  const [advBase, setAdvBase] = useState({ key: 0, text: '' });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisions, setRevisions] = useState<ContentRevision[] | null>(null);
  const [revError, setRevError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ContentRevisionBody | null>(null);
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dirty = item !== null && draft !== saved;
  const readOnly = archived;

  const loadRevisions = useCallback(async (): Promise<ContentRevision[] | null> => {
    const res = await api.adminListContentRevisions(id);
    if (res.ok) {
      setRevisions(res.data);
      setRevError(null);
      return res.data;
    }
    setRevError(contentError(res.error));
    return null;
  }, [id]);

  /** Put `body` in both editors as the saved and the working text. */
  const adopt = useCallback((body: string) => {
    setSaved(body);
    setDraft(body);
    setSimpleBase(body);
    setAdvBase((a) => ({ key: a.key + 1, text: body }));
  }, []);

  useEffect(() => {
    let live = true;
    void (async () => {
      const res = await api.adminGetContent(id);
      if (!live) return;
      if (!res.ok) return setLoadError(contentError(res.error));
      if (res.data.cohort_id) {
        const cs = await api.adminListCohorts();
        if (!live) return;
        if (cs.ok) setArchived(cs.data.find((c) => c.id === res.data.cohort_id)?.status === 'archived');
      }
      setItem(res.data);
      adopt(res.data.body_html);
      await loadRevisions();
    })();
    return () => {
      live = false;
    };
  }, [id, adopt, loadRevisions]);

  // Unsaved changes: ask before leaving (route change and tab close).
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  });
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirtyRef.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const switchMode = (m: 'simple' | 'advanced') => {
    if (m === mode) return;
    if (m === 'simple') setSimpleBase(draft);
    else setAdvBase((a) => ({ key: a.key + 1, text: draft }));
    setMode(m);
  };

  const label = (no: number) => revLabel(item?.kind ?? 'resource', no);

  const save = async (note: string) => {
    if (!item) return;
    setBusy(true);
    setError(null);
    const before = revisions?.find((r) => r.current)?.no ?? null;
    const res = await api.adminSaveContentBody(id, draft, note.trim() || null);
    setBusy(false);
    if (!res.ok) {
      setDlg(null);
      return setError(contentError(res.error));
    }
    const row = res.data;
    setSaved(draft);
    setDlg(null);
    const list = await loadRevisions();
    const no = row.version_no ?? list?.find((r) => r.current)?.no ?? null;
    setNotice(no !== null ? `Saved as ${label(no)}.` : 'Saved.');
    if (row.library_id && row.link_count > 1 && row.version_no !== null && row.version_no !== before) {
      const lib = await api.adminGetLibrary(row.library_id);
      if (lib.ok) setDlg({ type: 'prompt', detail: lib.data, versionNo: row.version_no });
    }
  };

  const openPreview = async (r: ContentRevision) => {
    setBusy(true);
    const res = await api.adminGetContentRevision(id, r.id);
    setBusy(false);
    if (res.ok) {
      setPreview(res.data);
      setError(null);
    } else setError(contentError(res.error));
  };

  const restore = async (r: ContentRevision) => {
    setBusy(true);
    const res = await api.adminRestoreContentRevision(id, r.id);
    if (!res.ok) {
      setBusy(false);
      setDlg(null);
      return setError(contentError(res.error));
    }
    const fresh = await api.adminGetContent(id);
    setBusy(false);
    setDlg(null);
    setPreview(null);
    if (fresh.ok) adopt(fresh.data.body_html);
    await loadRevisions();
    setNotice(`Restored ${label(r.no)}.`);
    setError(null);
  };

  if (loadError) {
    return (
      <section className="stack">
        <p role="alert" className="error">{loadError}</p>
        <Link to="/admin/content">← Content</Link>
      </section>
    );
  }
  if (!item) return <p role="status">Loading…</p>;

  const frameNav = hasFrameNavigation(draft);
  return (
    <section className="editor stack">
      <header className="editor-head">
        <Link to="/admin/content">← Content</Link>
        <div className="editor-title">
          <h1>{item.title}</h1>
          <span className="editor-meta">
            {KIND_LABEL[item.kind]}{item.cohort_code ? ` · ${item.cohort_code}` : ''} · {statusLabel(item)}
          </span>
        </div>
        <div className="editor-tools">
          {!readOnly ? (
            <div className="content-tabs" role="group" aria-label="Editor mode">
              <button type="button" aria-pressed={mode === 'simple'} onClick={() => switchMode('simple')}>Simple</button>
              <button type="button" aria-pressed={mode === 'advanced'} onClick={() => switchMode('advanced')}>Advanced</button>
            </div>
          ) : null}
          <button type="button" aria-pressed={historyOpen} onClick={() => setHistoryOpen((o) => !o)}>History</button>
          {!readOnly ? (
            <button type="button" className="editor-save" disabled={!dirty || busy || preview !== null} onClick={() => setDlg({ type: 'save' })}>Save</button>
          ) : null}
        </div>
      </header>
      {readOnly ? <p role="status" className="banner">This cohort is archived, so this content is read-only. You can still look at its history.</p> : null}
      {dirty ? <p role="status" className="editor-dirty">Unsaved changes</p> : null}
      {notice ? <p role="status">{notice}</p> : null}
      {error ? <p role="alert" className="error">{error}</p> : null}

      <div className={`editor-body${historyOpen ? ' with-history' : ''}`}>
        <div className="editor-main">
          {preview ? (
            <div className="editor-preview-banner" role="status">
              <span>Previewing <strong>{label(preview.no)}</strong> (read-only){preview.note ? ` · ${preview.note}` : ''}</span>
              <button type="button" onClick={() => setPreview(null)}>Back to editing</button>
            </div>
          ) : null}
          {preview || readOnly ? (
            <div className="editor-live solo">
              <ContentFrame key={preview?.id ?? 'saved'} html={preview ? preview.body_html : saved} title={preview ? `Preview of ${label(preview.no)}` : 'Page'} fill />
            </div>
          ) : null}
          {!readOnly ? (
            <div hidden={preview !== null} className="editor-pane">
              {mode === 'simple' ? (
                <SimpleEditor base={simpleBase} onChange={setDraft} />
              ) : (
                <AdvancedEditor key={advBase.key} initial={advBase.text} onChange={setDraft} />
              )}
            </div>
          ) : null}
        </div>
        {historyOpen ? (
          <HistoryPanel
            kind={item.kind}
            revisions={revisions}
            error={revError}
            previewingId={preview?.id ?? null}
            busy={busy}
            readOnly={readOnly}
            onPreview={(r) => void openPreview(r)}
            onRestore={(r) => setDlg({ type: 'restore', rev: r })}
          />
        ) : null}
      </div>

      {dlg?.type === 'save' ? (
        <SaveDialog warn={frameNav} busy={busy} onCancel={() => setDlg(null)} onSave={(n) => void save(n)} />
      ) : null}
      {dlg?.type === 'restore' ? (
        <Dialog title={`Restore ${label(dlg.rev.no)}`} submitLabel="Restore" onCancel={() => setDlg(null)} onSubmit={() => void restore(dlg.rev)} busy={busy}>
          <p>Restore {label(dlg.rev.no)}? The current text stays in history.</p>
          {dirty ? <p className="banner" role="note">Your unsaved changes will be discarded.</p> : null}
        </Dialog>
      ) : null}
      {dlg?.type === 'prompt' ? (
        <UpdatePrompt
          detail={dlg.detail}
          versionNo={dlg.versionNo}
          excludeContentId={id}
          onClose={(m) => {
            setDlg(null);
            if (m) setNotice(m);
          }}
        />
      ) : null}
      {blocker.state === 'blocked' ? (
        <Dialog title="Leave without saving?" submitLabel="Leave" onCancel={() => blocker.reset()} onSubmit={() => blocker.proceed()}>
          <p>You have unsaved changes. If you leave now they are lost.</p>
        </Dialog>
      ) : null}
    </section>
  );
}

function SaveDialog({ warn, busy, onCancel, onSave }: { warn: boolean; busy: boolean; onCancel: () => void; onSave: (note: string) => void }) {
  const [note, setNote] = useState('');
  return (
    <Dialog title="Save changes" submitLabel="Save" onCancel={onCancel} onSubmit={() => onSave(note)} busy={busy}>
      {warn ? <p className="banner" role="note">{FRAME_NAV_WARNING}</p> : null}
      <div className="field">
        <label htmlFor="ed-note">What changed? (optional)</label>
        <input id="ed-note" value={note} maxLength={NOTE_MAX} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Dialog>
  );
}
