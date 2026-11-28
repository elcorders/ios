import type { ContentRevision, ContentKind } from '../../../api/types';
import { formatColombo } from '../../../lib/time';
import { formatSize } from '../contentHelpers';

/** "r3" for resources, "v3" for tutorials and materials. */
export const revLabel = (kind: ContentKind, no: number): string => `${kind === 'resource' ? 'r' : 'v'}${no}`;

interface Props {
  kind: ContentKind;
  revisions: ContentRevision[] | null;
  error: string | null;
  /** Revision shown in the preview pane, if any. */
  previewingId: string | null;
  busy: boolean;
  readOnly: boolean;
  onPreview: (r: ContentRevision) => void;
  onRestore: (r: ContentRevision) => void;
}

/** Revision list: who, when, size, note; Preview and Restore per row (CONTRACT §S25). */
export function HistoryPanel({ kind, revisions, error, previewingId, busy, readOnly, onPreview, onRestore }: Props) {
  return (
    <aside className="card editor-history" aria-label="History">
      <h2>History</h2>
      {error ? <p role="alert" className="error">{error}</p> : null}
      {revisions === null && !error ? <p role="status">Loading…</p> : null}
      <ul>
        {revisions?.map((r) => {
          const label = revLabel(kind, r.no);
          return (
            <li key={r.id} className={previewingId === r.id ? 'previewing' : undefined} aria-label={label}>
              <div>
                <strong>{label}</strong>
                {r.current ? <span className="badge status-published">current</span> : null}
                {r.note ? <span className="editor-note"> {r.note}</span> : null}
              </div>
              <small>
                {formatColombo(r.created_at)} · {r.created_by_name ?? 'Unknown'} · {formatSize(r.size_bytes)}
                {r.link_count > 0 ? ` · used by ${r.link_count} ${r.link_count === 1 ? 'cohort' : 'cohorts'}` : ''}
              </small>
              <div className="content-actions">
                <button type="button" aria-label={`Preview ${label}`} onClick={() => onPreview(r)} disabled={busy}>Preview</button>
                {!readOnly && !r.current ? (
                  <button type="button" aria-label={`Restore ${label}`} onClick={() => onRestore(r)} disabled={busy}>Restore</button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
