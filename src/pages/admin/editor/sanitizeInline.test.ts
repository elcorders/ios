import { describe, expect, it } from 'vitest';
import { safeHref, sanitizeInline } from './sanitizeInline';

describe('sanitizeInline (inline allow-list)', () => {
  it('keeps b, strong, i, em, code, br and links with a safe href', () => {
    const html = 'A <b>bold</b>, <strong>strong</strong>, <i>it</i>, <em>em</em>, <code>x &lt; y</code><br>and <a href="https://example.edu/a?b=1&amp;c=2" title="T">a link</a>';
    expect(sanitizeInline(html)).toBe(html);
  });

  it('drops scripts, styles and event handlers, and unwraps other tags', () => {
    expect(sanitizeInline('x<script>alert(1)</script><style>p{}</style>y')).toBe('xy');
    expect(sanitizeInline('<span onclick="x()" style="color:red">hi</span> <img src=x onerror=alert(1)>there')).toBe('hi there');
    expect(sanitizeInline('<b onclick="x()" style="a:b" class="k">b</b>')).toBe('<b class="k">b</b>');
    expect(sanitizeInline('<font color=red>old</font> <u>u</u>')).toBe('old u');
  });

  it('removes javascript: and other unsafe link targets but keeps the words', () => {
    expect(sanitizeInline('<a href="javascript:alert(1)">go</a>')).toBe('go');
    expect(sanitizeInline('<a href=" jav&#x09;ascript:alert(1)">go</a>')).toBe('go');
    expect(sanitizeInline('<a href="data:text/html,x">go</a>')).toBe('go');
    expect(sanitizeInline('<a href="#part-2">go</a>')).toBe('<a href="#part-2">go</a>');
    expect(sanitizeInline('<a href="lesson2.html">go</a>')).toBe('<a href="lesson2.html">go</a>');
    expect(sanitizeInline('<a>no href</a>')).toBe('no href');
  });

  it('turns block wrappers added while typing into line breaks and trims one trailing br', () => {
    expect(sanitizeInline('one<div>two</div><div>three</div>')).toBe('one<br>two<br>three');
    expect(sanitizeInline('text<br>')).toBe('text');
  });

  it('escapes text so the result stays inert', () => {
    expect(sanitizeInline('a &lt;script&gt; &amp; b')).toBe('a &lt;script&gt; &amp; b');
    expect(sanitizeInline('a b')).toBe('a&nbsp;b');
    expect(sanitizeInline('<!-- c -->k')).toBe('k');
  });

  it('safeHref', () => {
    expect(safeHref('HTTP://x.edu')).toBe(true);
    expect(safeHref('mailto:a@example.edu')).toBe(true);
    expect(safeHref('vbscript:x')).toBe(false);
    expect(safeHref('java\nscript:x')).toBe(false);
  });
});
