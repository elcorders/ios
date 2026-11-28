import { sanitizeInline } from './sanitizeInline';

/**
 * Simple-mode source mapping (CONTRACT §S25). The uploaded source is scanned with a small tokenizer
 * that records, for every editable text element, the byte range of its inner HTML. The preview gets a
 * copy with `data-ios-edit="n"` added to those start tags; saving splices only the changed inner
 * ranges back into the original string, so everything else stays byte-identical.
 * The tokenizer follows the HTML tokenizing rules closely enough for authored pages; each candidate is
 * then cross-checked against what DOMParser (the browser's own parser) makes of the tagged copy, and any
 * element the two disagree on is simply not editable.
 */

export const EDIT_ATTR = 'data-ios-edit';

/** Text-bearing elements that can be edited by click. */
const EDITABLE = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'td', 'th', 'caption', 'figcaption', 'blockquote', 'dt', 'dd',
  'button', 'a', 'label', 'summary', 'legend', 'div', 'span',
]);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes']);
const INLINE_OK = /^(?:b|strong|i|em|a|code|br)$/i;

interface Tok {
  kind: 'open' | 'close';
  name: string;
  /** `<` offset. */
  start: number;
  /** Offset just after `>`. */
  end: number;
  /** Offset just after the tag name (where an attribute can be inserted). */
  nameEnd: number;
  selfClose: boolean;
}

const WS = /[\t\n\f\r ]/;

/** Split HTML source into start and end tags, skipping comments, doctype and raw-text element bodies. */
export function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  const n = src.length;
  let i = 0;
  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt < 0) break;
    const c = src[lt + 1] ?? '';
    if (src.startsWith('<!--', lt)) {
      const e = src.indexOf('-->', lt + 4);
      i = e < 0 ? n : e + 3;
      continue;
    }
    if (c === '!' || c === '?') {
      const e = src.indexOf('>', lt);
      i = e < 0 ? n : e + 1;
      continue;
    }
    if (c === '/') {
      if (!/[a-zA-Z]/.test(src[lt + 2] ?? '')) {
        const e = src.indexOf('>', lt);
        i = e < 0 ? n : e + 1;
        continue;
      }
      const e = src.indexOf('>', lt);
      if (e < 0) break;
      const name = /^[^\s/>]*/.exec(src.slice(lt + 2, e))![0].toLowerCase();
      toks.push({ kind: 'close', name, start: lt, end: e + 1, nameEnd: lt + 2 + name.length, selfClose: false });
      i = e + 1;
      continue;
    }
    if (!/[a-zA-Z]/.test(c)) {
      i = lt + 1;
      continue;
    }
    let j = lt + 1;
    while (j < n && !WS.test(src[j]!) && src[j] !== '/' && src[j] !== '>') j++;
    const name = src.slice(lt + 1, j).toLowerCase();
    const nameEnd = j;
    let selfClose = false;
    let closed = false;
    while (j < n) {
      while (j < n && WS.test(src[j]!)) j++;
      const ch = src[j];
      if (ch === '>') {
        j++;
        closed = true;
        break;
      }
      if (ch === '/') {
        if (src[j + 1] === '>') {
          selfClose = true;
          j += 2;
          closed = true;
          break;
        }
        j++;
        continue;
      }
      j++; // attribute name (may start with "=")
      while (j < n && !WS.test(src[j]!) && src[j] !== '/' && src[j] !== '>' && src[j] !== '=') j++;
      while (j < n && WS.test(src[j]!)) j++;
      if (src[j] === '=') {
        j++;
        while (j < n && WS.test(src[j]!)) j++;
        const q = src[j];
        if (q === '"' || q === "'") {
          const e = src.indexOf(q, j + 1);
          j = e < 0 ? n : e + 1;
        } else {
          while (j < n && !WS.test(src[j]!) && src[j] !== '>') j++;
        }
      }
    }
    if (!closed) break; // an unterminated tag at the end of the file is dropped by browsers
    toks.push({ kind: 'open', name, start: lt, end: j, nameEnd, selfClose });
    i = j;
    if (RAW.has(name)) {
      const re = new RegExp(`</${name}(?=[\\s/>])`, 'ig');
      re.lastIndex = j;
      const m = re.exec(src);
      i = m ? m.index : n;
    }
  }
  return toks;
}

export interface EditSpan {
  id: number;
  tag: string;
  /** Offset of the end of the start tag's name (attribute insertion point). */
  nameEnd: number;
  /** Inner HTML range in the original source. */
  innerStart: number;
  innerEnd: number;
  /** Sanitised original inner HTML (what an unchanged element reports). */
  text: string;
}

/** Inner source holds only text and the inline allow-list (no comments, no other tags). */
function inlineOnly(inner: string): boolean {
  if (inner.includes('<!') || inner.includes('<?')) return false;
  const rest = inner.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)(?:\s[^<>]*)?\/?>/g, (m, name: string) => (INLINE_OK.test(name) ? '' : m));
  return !rest.includes('<') && inner.replace(/<[^>]*>/g, '').trim() !== '';
}

interface Candidate { tag: string; nameEnd: number; innerStart: number; innerEnd: number }

function candidates(src: string, toks: Tok[]): Candidate[] {
  const stack: { name: string; tok: Tok }[] = [];
  const found: Candidate[] = [];
  for (const t of toks) {
    if (t.kind === 'open') {
      if (VOID.has(t.name) || (t.selfClose && !EDITABLE.has(t.name))) continue;
      stack.push({ name: t.name, tok: t });
      continue;
    }
    let k = stack.length - 1;
    while (k >= 0 && stack[k]!.name !== t.name) k--;
    if (k < 0) continue; // stray end tag
    const open = stack[k]!.tok;
    stack.length = k; // elements above it were closed implicitly
    if (!EDITABLE.has(t.name)) continue;
    const inner = src.slice(open.end, t.start);
    if (inlineOnly(inner)) found.push({ tag: t.name, nameEnd: open.nameEnd, innerStart: open.end, innerEnd: t.start });
  }
  found.sort((a, b) => a.innerStart - b.innerStart);
  // Keep the outermost: an editable inside another editable (a link inside a paragraph) is edited with its parent.
  const out: Candidate[] = [];
  for (const c of found) {
    const prev = out[out.length - 1];
    if (prev && c.innerStart >= prev.innerStart && c.innerEnd <= prev.innerEnd) continue;
    out.push(c);
  }
  return out;
}

function tag(src: string, spans: Pick<EditSpan, 'id' | 'nameEnd'>[]): string {
  let out = '';
  let pos = 0;
  for (const s of spans) {
    out += `${src.slice(pos, s.nameEnd)} ${EDIT_ATTR}="${s.id}"`;
    pos = s.nameEnd;
  }
  return out + src.slice(pos);
}

export interface Scanned {
  /** Original source with `data-ios-edit` added to the editable start tags (preview only). */
  tagged: string;
  spans: EditSpan[];
}

/** Find the editable elements of `source` and build the tagged preview copy. */
export function scanEditable(source: string): Scanned {
  const cands = candidates(source, tokenize(source)).map((c, id) => ({ ...c, id }));
  if (cands.length === 0) return { tagged: source, spans: [] };
  const doc = new DOMParser().parseFromString(tag(source, cands), 'text/html');
  const spans: EditSpan[] = [];
  for (const c of cands) {
    const el = doc.querySelector(`[${EDIT_ATTR}="${c.id}"]`);
    const text = sanitizeInline(source.slice(c.innerStart, c.innerEnd));
    if (!el || el.localName !== c.tag || sanitizeInline(el.innerHTML) !== text) continue;
    spans.push({ ...c, text });
  }
  return { tagged: tag(source, spans), spans };
}

/** Splice the changed elements' new inner HTML into `source`; every other byte is kept. */
export function applyEdits(source: string, spans: EditSpan[], edits: ReadonlyMap<number, string>): string {
  let out = '';
  let pos = 0;
  for (const s of [...spans].sort((a, b) => a.innerStart - b.innerStart)) {
    const html = edits.get(s.id);
    if (html === undefined || html === s.text) continue;
    out += source.slice(pos, s.innerStart) + html;
    pos = s.innerEnd;
  }
  return out + source.slice(pos);
}
