import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { editBridgeMain, EDIT_BRIDGE_SCRIPT, MAX_EDIT_HTML, parseEditMessage, withEditBridge } from './editBridge';

describe('parseEditMessage (validation of what the frame sends)', () => {
  const ids = new Set([0, 3]);
  it('accepts ready and text messages for known ids', () => {
    expect(parseEditMessage({ type: 'ios-edit', op: 'ready' }, ids)).toEqual({ op: 'ready' });
    expect(parseEditMessage({ type: 'ios-edit', op: 'text', id: 3, html: 'x' }, ids)).toEqual({ op: 'text', id: 3, html: 'x' });
  });
  it('rejects anything else', () => {
    for (const bad of [
      null, 'x', 42, {}, { type: 'ios-bridge', op: 'ready' }, { type: 'ios-edit' }, { type: 'ios-edit', op: 'delete' },
      { type: 'ios-edit', op: 'text', id: 9, html: 'x' }, { type: 'ios-edit', op: 'text', id: '3', html: 'x' },
      { type: 'ios-edit', op: 'text', id: 1.5, html: 'x' }, { type: 'ios-edit', op: 'text', id: 3, html: 5 },
      { type: 'ios-edit', op: 'text', id: 3 }, { type: 'ios-edit', op: 'text', id: 3, html: 'x'.repeat(MAX_EDIT_HTML + 1) },
    ]) expect(parseEditMessage(bad, ids)).toBeNull();
  });
});

describe('withEditBridge', () => {
  it('inserts the script before the last </body>, or appends', () => {
    expect(withEditBridge('<body><p>x</p></body>')).toBe(`<body><p>x</p>${EDIT_BRIDGE_SCRIPT}</body>`);
    expect(withEditBridge('<p>x</p>')).toBe(`<p>x</p>${EDIT_BRIDGE_SCRIPT}`);
    const s = 'a"</body>"<script>x</script></body>';
    expect(withEditBridge(s).endsWith(`${EDIT_BRIDGE_SCRIPT}</body>`)).toBe(true);
  });
});

describe('bridge inside the frame', () => {
  let frame: HTMLIFrameElement;
  let win: Window & typeof globalThis;
  const sent: unknown[] = [];
  const onMsg = (e: MessageEvent) => void sent.push(e.data);

  beforeEach(() => {
    sent.length = 0;
    window.addEventListener('message', onMsg);
    frame = document.createElement('iframe');
    document.body.appendChild(frame);
    win = frame.contentWindow as Window & typeof globalThis;
    win.document.body.innerHTML =
      '<p id="a" data-ios-edit="0">Hello <b>there</b></p><p id="plain">Plain</p><button id="btn" data-ios-edit="1">Go</button>';
    win.document.execCommand = vi.fn(() => true);
    editBridgeMain(win, 'data-ios-edit');
  });
  afterEach(() => {
    frame.remove();
    window.removeEventListener('message', onMsg);
    vi.restoreAllMocks();
  });

  const el = (id: string) => win.document.getElementById(id)!;
  const click = (e: Element) => e.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));

  it('says it is ready, and runs as serialised text (self-contained)', async () => {
    await vi.waitFor(() => expect(sent).toContainEqual({ type: 'ios-edit', op: 'ready' }));
    const text = EDIT_BRIDGE_SCRIPT.replace(/^<script>/, '').replace(/<\/script>$/, '');
    expect(() => win.eval(text)).not.toThrow();
  });

  it('makes a clicked editable element contenteditable and blocks the page\'s own click handlers', () => {
    const page = vi.fn();
    win.document.addEventListener('click', page);
    const notPrevented = click(el('a'));
    expect(notPrevented).toBe(false);
    expect(el('a').getAttribute('contenteditable')).toBe('true');
    expect(page).not.toHaveBeenCalled();
    click(el('plain'));
    expect(page).toHaveBeenCalledTimes(1);
    expect(el('plain').hasAttribute('contenteditable')).toBe(false);
  });

  it('clicking an inner link edits its block instead of following the link', () => {
    win.document.body.innerHTML = '<p id="q" data-ios-edit="2">Go <a id="l" href="https://example.edu">here</a></p>';
    expect(click(el('l'))).toBe(false);
    expect(el('q').getAttribute('contenteditable')).toBe('true');
  });

  it('posts the element id and html on input and on blur, then stops editing', async () => {
    click(el('a'));
    el('a').innerHTML = 'Hello <i>world</i>';
    el('a').dispatchEvent(new win.Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(sent).toContainEqual({ type: 'ios-edit', op: 'text', id: 0, html: 'Hello <i>world</i>' }));
    el('a').dispatchEvent(new win.FocusEvent('focusout', { bubbles: true }));
    expect(el('a').hasAttribute('contenteditable')).toBe(false);
  });

  it('only one element is editable at a time', () => {
    click(el('a'));
    click(el('btn'));
    expect(el('a').hasAttribute('contenteditable')).toBe(false);
    expect(el('btn').getAttribute('contenteditable')).toBe('true');
  });

  it('Enter inserts a line break; keys do not reach the page while typing', () => {
    click(el('a'));
    const page = vi.fn();
    win.document.addEventListener('keydown', page);
    const ev = new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    el('a').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(win.document.execCommand).toHaveBeenCalledWith('insertLineBreak');
    expect(page).not.toHaveBeenCalled();
  });

  it('pastes as plain text only', () => {
    click(el('a'));
    const ev = new win.Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData?: unknown };
    ev.clipboardData = { getData: (t: string) => (t === 'text/plain' ? 'plain <b>text</b>' : '<h1>rich</h1>') };
    el('a').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(win.document.execCommand).toHaveBeenCalledWith('insertText', false, 'plain <b>text</b>');
  });
});
