/**
 * Inline allow-list for text edited in Simple mode (CONTRACT §S25): b, strong, i, em, a (href), code, br.
 * Anything else is unwrapped (its text and allowed children stay); script, style and similar are dropped
 * with their content. The input is parsed by DOMParser into a detached document: nothing runs and no
 * resource is fetched.
 */
const KEEP = new Set(['b', 'strong', 'i', 'em', 'a', 'code', 'br']);
const DROP = new Set(['script', 'style', 'template', 'noscript', 'iframe', 'object', 'embed', 'textarea', 'select', 'svg', 'math', 'title', 'head']);
/** Attributes copied per tag (class keeps the page's own styling; href is checked). */
const ATTRS: Record<string, readonly string[]> = {
  a: ['href', 'title', 'class'], b: ['class'], strong: ['class'], i: ['class'], em: ['class'], code: ['class'], br: [],
};

/** href rule: no scheme (relative, `#…`, `/…`) or http, https, mailto, tel. */
export function safeHref(value: string): boolean {
  // eslint-disable-next-line no-control-regex -- browsers ignore control characters and spaces inside a scheme
  const v = value.replace(/[\u0000- \u007f]+/g, '');
  const m = /^([a-z][a-z0-9+.-]*):/i.exec(v);
  return !m || ['http', 'https', 'mailto', 'tel'].includes(m[1]!.toLowerCase());
}

const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replaceAll('\u00a0', '&nbsp;');
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function walk(parent: Node, out: string[]): void {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === 3) {
      out.push(escText(node.textContent ?? ''));
      continue;
    }
    if (node.nodeType !== 1) continue; // comments, processing instructions
    const el = node as Element;
    const name = el.localName;
    if (DROP.has(name)) continue;
    if (!KEEP.has(name)) {
      // Block wrappers the browser adds while typing (div, p) become a line break between runs.
      const block = name === 'div' || name === 'p';
      if (block && out.length > 0 && !/<br>$/.test(out[out.length - 1]!)) out.push('<br>');
      walk(el, out);
      continue;
    }
    if (name === 'br') {
      out.push('<br>');
      continue;
    }
    if (name === 'a') {
      const href = el.getAttribute('href');
      if (href === null || !safeHref(href)) {
        walk(el, out); // no usable link: keep the words
        continue;
      }
    }
    const attrs = (ATTRS[name] ?? [])
      .map((a) => [a, el.getAttribute(a)] as const)
      .filter((p): p is readonly [string, string] => p[1] !== null && p[1] !== '')
      .map(([a, v]) => ` ${a}="${escAttr(v)}"`)
      .join('');
    out.push(`<${name}${attrs}>`);
    walk(el, out);
    out.push(`</${name}>`);
  }
}

/** Sanitise inline HTML to the allow-list. A single trailing `<br>` (browsers add one) is removed. */
export function sanitizeInline(html: string): string {
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}`, 'text/html');
  const out: string[] = [];
  walk(doc.body, out);
  return out.join('').replace(/<br>$/, '');
}
