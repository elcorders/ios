import { describe, expect, it } from 'vitest';
import { applyEdits, EDIT_ATTR, scanEditable, tokenize } from './sourceEdit';

const PAGE = `<!DOCTYPE html>
<html lang="en"><!-- keep me -->
<head>
<meta charset="utf-8">
<title>Demo > page</title>
<style>
  p > b { color: red } /* <p>not a tag</p> */
</style>
</head>
<body class='a  b'   data-x = "1">
<h1   id="top">Title &copy; one</h1>
<p>First <b>bold</b> and <a href="x.html" class='k'>link</a>.</p>
<p data-note="a>b">Second paragraph</p>
<ul>
  <li>Item one</li>
  <li>Item <i>two</i></li>
</ul>
<table><tr><td>Cell A</td><td></td></tr></table>
<button id="b" onclick="go('<p>x</p>')">Tap me</button> <span id="n">0</span>
<div class="card"><p>Nested p</p><span>Inline</span></div>
<script>
  var s = "</p><p>tricky</p>"; document.getElementById('b').onclick = function () { n.textContent = '1' };
</script>
<!-- <p>commented</p> -->
</body></html>
`;

const textOf = (src: string, tag: string, contains: string) => {
  const { spans } = scanEditable(src);
  return spans.find((s) => s.tag === tag && src.slice(s.innerStart, s.innerEnd).includes(contains));
};

describe('tokenize', () => {
  it('skips comments, scripts, styles and quoted ">" in attributes', () => {
    const names = tokenize(PAGE).filter((t) => t.kind === 'open').map((t) => t.name);
    expect(names).toContain('h1');
    expect(names.filter((n) => n === 'p')).toHaveLength(3);
    expect(names.filter((n) => n === 'script')).toHaveLength(1);
    expect(names.filter((n) => n === 'style')).toHaveLength(1);
  });
});

describe('scanEditable', () => {
  it('finds text blocks of the uploaded source and tags only those', () => {
    const { tagged, spans } = scanEditable(PAGE);
    const tags = spans.map((s) => s.tag);
    expect(tags).toEqual(expect.arrayContaining(['h1', 'p', 'li', 'td', 'button', 'span']));
    expect(tagged.match(new RegExp(EDIT_ATTR, 'g'))).toHaveLength(spans.length);
    expect(tagged).not.toContain('commented" ' + EDIT_ATTR);
    // never tags script text, comments or the empty cell
    expect(tagged).toContain('<script>');
    expect(spans.some((s) => PAGE.slice(s.innerStart, s.innerEnd).includes('tricky'))).toBe(false);
    expect(spans.some((s) => PAGE.slice(s.innerStart, s.innerEnd).includes('commented'))).toBe(false);
    expect(spans.filter((s) => s.tag === 'td')).toHaveLength(1);
  });

  it('does not make a block editable when it holds other tags (outer div, nested paragraph)', () => {
    const { spans } = scanEditable(PAGE);
    expect(spans.some((s) => s.tag === 'div')).toBe(false);
    expect(textOf(PAGE, 'p', 'Nested p')).toBeDefined();
  });

  it('keeps the outermost editable when a link sits inside a paragraph', () => {
    const { spans } = scanEditable(PAGE);
    expect(spans.some((s) => s.tag === 'a')).toBe(false);
    expect(textOf(PAGE, 'p', 'First')).toBeDefined();
  });

  it('skips elements the browser parses differently (implied end tags, stray tags)', () => {
    const src = '<body><p>one<p>two</p></body>';
    const { spans } = scanEditable(src);
    expect(spans.map((s) => src.slice(s.innerStart, s.innerEnd))).toEqual(['two']);
    const odd = scanEditable('<body><p>a</b>b</p><template><p>in template</p></template></body>');
    expect(odd.spans.map((s) => s.text)).toEqual(['ab']);
  });

  it('returns the source unchanged when nothing is editable', () => {
    const src = '<body><svg><text>x</text></svg><script>1</script></body>';
    expect(scanEditable(src)).toEqual({ tagged: src, spans: [] });
  });
});

describe('applyEdits (write-back keeps untouched bytes)', () => {
  it('returns the identical string when there are no edits or edits equal the original', () => {
    const { spans } = scanEditable(PAGE);
    expect(applyEdits(PAGE, spans, new Map())).toBe(PAGE);
    const same = new Map(spans.map((s) => [s.id, s.text]));
    expect(applyEdits(PAGE, spans, same)).toBe(PAGE);
  });

  it('changes only the edited element; scripts, styles, comments and odd attributes stay byte-identical', () => {
    const h1 = textOf(PAGE, 'h1', 'Title')!;
    const p = textOf(PAGE, 'p', 'Second')!;
    const out = applyEdits(PAGE, scanEditable(PAGE).spans, new Map([[h1.id, 'New <b>title</b>'], [p.id, 'Changed &amp; done']]));
    const expected = PAGE.replace('Title &copy; one', 'New <b>title</b>').replace('Second paragraph', 'Changed &amp; done');
    expect(out).toBe(expected);
    // everything outside the two ranges is the same bytes
    for (const keep of [
      '<!-- keep me -->', "<body class='a  b'   data-x = \"1\">", '<h1   id="top">', '<p data-note="a>b">',
      'p > b { color: red } /* <p>not a tag</p> */', 'var s = "</p><p>tricky</p>";', '<!-- <p>commented</p> -->',
      `onclick="go('<p>x</p>')"`, '<a href="x.html" class=\'k\'>link</a>',
    ]) expect(out).toContain(keep);
  });

  it('applies several edits (including adjacent ones) from the end so offsets stay right', () => {
    const src = '<body><p>aa</p><p>bb</p><p>cc</p></body>';
    const { spans } = scanEditable(src);
    const out = applyEdits(src, spans, new Map([[spans[0]!.id, 'AAAAAA'], [spans[2]!.id, 'C']]));
    expect(out).toBe('<body><p>AAAAAA</p><p>bb</p><p>C</p></body>');
  });

  it('works on a page with only fragments (no html or body tags) and CRLF line ends', () => {
    const src = '<h2>One</h2>\r\n<p>Two\r\nlines</p>\r\n';
    const { spans } = scanEditable(src);
    expect(spans).toHaveLength(2);
    const out = applyEdits(src, spans, new Map([[spans[1]!.id, 'Three']]));
    expect(out).toBe('<h2>One</h2>\r\n<p>Three</p>\r\n');
  });
});
