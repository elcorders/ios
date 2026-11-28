import { EDIT_ATTR } from './sourceEdit';

/**
 * Simple-mode bridge (CONTRACT §S25). It runs inside the sandboxed preview iframe (allow-scripts, no
 * same-origin, D44), so it can only talk to the app with postMessage, and only upwards:
 * `{ type: 'ios-edit', op: 'ready' }` and `{ type: 'ios-edit', op: 'text', id, html }`.
 * Hover outlines editable elements, a click makes one contenteditable, pasting inserts plain text,
 * Enter inserts a line break, and the page's own click/key handlers do not run on editable text.
 *
 * `editBridgeMain` is serialised with Function#toString: keep it self-contained (no imports, no outer
 * variables; the attribute name is passed in as a parameter).
 */
export function editBridgeMain(win: Window, attr: string): void {
  const doc = win.document;
  const sel = `[${attr}]`;
  const style = doc.createElement('style');
  style.textContent =
    `${sel}:hover{outline:2px dashed #4f8cff!important;outline-offset:2px!important;cursor:text!important}` +
    `${sel}[contenteditable]{outline:2px solid #4f8cff!important;outline-offset:2px!important;cursor:text!important;-webkit-user-select:text!important;user-select:text!important}`;
  (doc.head || doc.documentElement).appendChild(style);
  let current: HTMLElement | null = null;
  const post = (m: Record<string, unknown>) => {
    m['type'] = 'ios-edit';
    win.parent.postMessage(m, '*');
  };
  const editable = (t: EventTarget | null): HTMLElement | null => {
    let n = t as Node | null;
    if (n && n.nodeType === 3) n = n.parentNode;
    return n && (n as Element).closest ? ((n as Element).closest(sel) as HTMLElement | null) : null;
  };
  const report = (el: HTMLElement) => {
    const id = Number(el.getAttribute(attr));
    if (Number.isInteger(id) && id >= 0) post({ op: 'text', id, html: el.innerHTML });
  };
  const stop = (el: HTMLElement | null) => {
    if (!el) return;
    el.removeAttribute('contenteditable');
    if (current === el) current = null;
  };
  const caretAt = (x: number, y: number) => {
    try {
      const d = doc as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null; caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null };
      let r: Range | null = null;
      if (d.caretRangeFromPoint) r = d.caretRangeFromPoint(x, y);
      else if (d.caretPositionFromPoint) {
        const p = d.caretPositionFromPoint(x, y);
        if (p) {
          r = doc.createRange();
          r.setStart(p.offsetNode, p.offset);
        }
      }
      const s = win.getSelection();
      if (r && s) {
        r.collapse(true);
        s.removeAllRanges();
        s.addRange(r);
      }
    } catch {
      // caret stays where the browser put it
    }
  };

  win.addEventListener('click', (e) => {
    const el = editable(e.target);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    if (current === el) return;
    stop(current);
    current = el;
    el.setAttribute('contenteditable', 'true');
    el.focus();
    caretAt((e as MouseEvent).clientX, (e as MouseEvent).clientY);
  }, true);

  const guard = (e: Event) => {
    const el = editable(e.target);
    if (el && el === current) e.stopPropagation(); // the page's shortcuts must not fire while typing
  };
  win.addEventListener('keyup', (e) => {
    guard(e);
    if (e.key === ' ' && current && current.localName === 'button') e.preventDefault();
  }, true);
  win.addEventListener('keydown', (e) => {
    const el = editable(e.target);
    if (!el || el !== current) return;
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      doc.execCommand('insertLineBreak');
    } else if (e.key === 'Escape') {
      el.blur();
    } else if (e.key === ' ' && (el.localName === 'button' || el.localName === 'summary')) {
      e.preventDefault();
      doc.execCommand('insertText', false, ' ');
    }
  }, true);
  win.addEventListener('keypress', guard, true);
  win.addEventListener('paste', (e) => {
    const el = editable(e.target);
    if (!el || el !== current) return;
    e.preventDefault();
    e.stopPropagation();
    const text = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
    if (text) doc.execCommand('insertText', false, text);
  }, true);
  win.addEventListener('drop', (e) => {
    if (editable(e.target)) e.preventDefault();
  }, true);
  win.addEventListener('input', (e) => {
    const el = editable(e.target);
    if (el && el === current) report(el);
  }, true);
  win.addEventListener('focusout', (e) => {
    const el = editable(e.target);
    if (!el || el !== current) return;
    report(el);
    stop(el);
  }, true);
  post({ op: 'ready' });
}

export const EDIT_BRIDGE_SCRIPT = `<script>(${editBridgeMain.toString()})(window,${JSON.stringify(EDIT_ATTR)});</script>`;

/** Largest `html` the parent accepts from the frame (a text block, not a page). */
export const MAX_EDIT_HTML = 200_000;

export type EditMessage = { op: 'ready' } | { op: 'text'; id: number; html: string };

/** Shape check for a message from the frame. The caller has already checked `event.source`. */
export function parseEditMessage(data: unknown, knownIds: ReadonlySet<number>): EditMessage | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d['type'] !== 'ios-edit') return null;
  if (d['op'] === 'ready') return { op: 'ready' };
  if (d['op'] !== 'text') return null;
  const id = d['id'];
  const html = d['html'];
  if (typeof id !== 'number' || !Number.isInteger(id) || !knownIds.has(id)) return null;
  if (typeof html !== 'string' || html.length > MAX_EDIT_HTML) return null;
  return { op: 'text', id, html };
}

/** Insert the bridge before the last `</body>` (or at the end). */
export function withEditBridge(html: string): string {
  const idx = html.search(/<\/body\s*>(?![\s\S]*<\/body\s*>)/i);
  return idx >= 0 ? html.slice(0, idx) + EDIT_BRIDGE_SCRIPT + html.slice(idx) : html + EDIT_BRIDGE_SCRIPT;
}
