import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from '../../../routes';
import { api } from '../../../api';
import { resetMockAuth } from '../../../api/mock/auth';
import { resetMockAdmin } from '../../../api/mock/admin';
import { resetMockContent } from '../../../api/mock/content';

// CodeMirror needs real layout; the page logic is tested against a plain textarea with the same contract.
vi.mock('./cmEditor', () => ({
  mountEditor: (parent: HTMLElement, text: string, _wrap: boolean, onChange: (t: string) => void) => {
    const ta = document.createElement('textarea');
    ta.setAttribute('aria-label', 'HTML source');
    ta.value = text;
    ta.addEventListener('input', () => onChange(ta.value));
    parent.appendChild(ta);
    return { getText: () => ta.value, find: () => undefined, destroy: () => ta.remove() };
  },
}));

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

// The route loads the page lazily; warm the module so the first test is not at the mercy of a busy machine.
beforeAll(async () => {
  await import('./ContentEditorPage');
}, 60_000);

beforeEach(async () => {
  resetMockAuth();
  resetMockAdmin();
  resetMockContent();
  localStorage.clear();
  await api.verifyEmailCode('admin@example.edu', '123456');
});

const frame = async () => (await screen.findByTitle('Page editor')) as HTMLIFrameElement;
/** What the bridge in the frame would post (the real script does not run in jsdom). */
async function fromFrame(f: HTMLIFrameElement, data: unknown, source: MessageEventSource | null = f.contentWindow) {
  await act(async () => {}); // let the page's effects (the message listener) attach first
  await act(async () => {
    window.dispatchEvent(new MessageEvent('message', { data, source }));
  });
}
const edit = (f: HTMLIFrameElement, id: number, html: string) => fromFrame(f, { type: 'ios-edit', op: 'text', id, html });
const bodyOf = async (id: string) => {
  const r = await api.adminGetContent(id);
  if (!r.ok) throw new Error(r.error.code);
  return r.data.body_html;
};
const saveBtn = () => screen.getByRole('button', { name: 'Save' });

describe('content editor page', () => {
  it('is admin only', async () => {
    resetMockAuth();
    await api.verifyEmailCode('student001@example.edu', '123456');
    open('/admin/content/content-r1/edit');
    expect(await screen.findByRole('heading', { name: 'Not allowed' })).toBeInTheDocument();
  });

  it('opens in Simple mode with Save disabled until something changes', async () => {
    open('/admin/content/content-r1/edit');
    expect(await screen.findByRole('heading', { name: 'Lab Mac setup' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Simple' })).toHaveAttribute('aria-pressed', 'true');
    expect(await frame()).toHaveAttribute('sandbox', expect.not.stringContaining('allow-same-origin'));
    expect((await frame()).getAttribute('sandbox')).toContain('allow-scripts');
    expect(saveBtn()).toBeDisabled();
    expect(screen.getByRole('note')).toHaveTextContent("Text drawn by the page's scripts can only be changed in Advanced.");
  });

  it('simple edit, save with a note, history shows r2, restore r1', async () => {
    const before = await bodyOf('content-r1');
    open('/admin/content/content-r1/edit');
    const f = await frame();
    // ids: 0 h1, 1 paragraph, 2 button, 3 counter
    await edit(f, 1, 'Edited <b>text</b> &amp; more');
    expect(saveBtn()).toBeEnabled();
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

    fireEvent.click(saveBtn());
    const dlg = screen.getByRole('dialog');
    fireEvent.change(within(dlg).getByLabelText('What changed? (optional)'), { target: { value: 'Reworded intro' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved as r2.')).toBeInTheDocument();
    expect(saveBtn()).toBeDisabled();
    expect(await bodyOf('content-r1')).toBe(before.replace('Fictional mock content.', 'Edited <b>text</b> &amp; more'));

    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    const r2 = await screen.findByRole('listitem', { name: 'r2' });
    expect(r2).toHaveTextContent('Reworded intro');
    expect(r2).toHaveTextContent('current');
    expect(r2).toHaveTextContent('Test Admin');
    expect(within(r2).queryByRole('button', { name: 'Restore r2' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Restore r1' }));
    const confirm = screen.getByRole('dialog');
    expect(confirm).toHaveTextContent('Restore r1? The current text stays in history.');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Restore' }));
    expect(await screen.findByText('Restored r1.')).toBeInTheDocument();
    expect(await bodyOf('content-r1')).toBe(before);
    expect(await screen.findByRole('listitem', { name: 'r3' })).toHaveTextContent('Restored from r1');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('ignores messages from other windows and malformed messages', async () => {
    open('/admin/content/content-r1/edit');
    const f = await frame();
    await fromFrame(f, { type: 'ios-edit', op: 'text', id: 1, html: 'evil' }, window);
    await fromFrame(f, { type: 'ios-edit', op: 'text', id: 99, html: 'x' });
    await fromFrame(f, { type: 'ios-edit', op: 'text', id: 1, html: 42 });
    await fromFrame(f, { type: 'other' });
    expect(saveBtn()).toBeDisabled();
  });

  it('sanitises what the frame sends (no script, no event handlers)', async () => {
    open('/admin/content/content-r1/edit');
    const f = await frame();
    await edit(f, 1, 'Hi <img src=x onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">x</a>');
    fireEvent.click(saveBtn());
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }));
    await screen.findByText('Saved as r2.');
    const saved = await bodyOf('content-r1');
    expect(saved).toContain('<p>Hi x</p>');
    expect(saved).not.toMatch(/onerror|alert\(2\)|javascript:/);
  });

  it('changing a block back to its original text leaves nothing to save', async () => {
    open('/admin/content/content-r1/edit');
    const f = await frame();
    await edit(f, 1, 'Changed');
    expect(saveBtn()).toBeEnabled();
    await edit(f, 1, 'Fictional mock content.');
    expect(saveBtn()).toBeDisabled();
  });

  it('Advanced mode: edit the source, save, and unsaved changes survive switching modes', async () => {
    open('/admin/content/content-r2/edit');
    const f = await frame();
    await edit(f, 1, 'From simple');
    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    const src = (await screen.findByLabelText('HTML source')) as HTMLTextAreaElement;
    expect(src.value).toContain('<p>From simple</p>');
    fireEvent.input(src, { target: { value: src.value.replace('From simple', 'From advanced') } });
    expect(saveBtn()).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Simple' }));
    await frame();
    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    expect(((await screen.findByLabelText('HTML source')) as HTMLTextAreaElement).value).toContain('From advanced');
    fireEvent.click(saveBtn());
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved as r2.')).toBeInTheDocument();
    expect(await bodyOf('content-r2')).toContain('<p>From advanced</p>');
  });

  it('the live preview follows the source after a pause', async () => {
    open('/admin/content/content-r1/edit');
    fireEvent.click(await screen.findByRole('button', { name: 'Advanced' }));
    const src = (await screen.findByLabelText('HTML source')) as HTMLTextAreaElement;
    const preview = screen.getByTitle('Live preview') as HTMLIFrameElement;
    fireEvent.input(src, { target: { value: '<p>live text</p>' } });
    expect(preview.getAttribute('srcdoc')).not.toContain('live text');
    await waitFor(() => expect((screen.getByTitle('Live preview') as HTMLIFrameElement).getAttribute('srcdoc')).toContain('live text'), { timeout: 3000 });
  });

  it('warns about navigation scripts in the save dialog', async () => {
    open('/admin/content/content-r1/edit');
    fireEvent.click(await screen.findByRole('button', { name: 'Advanced' }));
    const src = (await screen.findByLabelText('HTML source')) as HTMLTextAreaElement;
    fireEvent.input(src, { target: { value: '<p>x</p><script>location.replace("#a")</script>' } });
    fireEvent.click(saveBtn());
    expect(within(screen.getByRole('dialog')).getByRole('note')).toHaveTextContent(/blank frame/);
  });

  it('rejects a note over 200 characters in the field itself', async () => {
    open('/admin/content/content-r1/edit');
    fireEvent.click(await screen.findByRole('button', { name: 'Advanced' }));
    fireEvent.input(await screen.findByLabelText('HTML source'), { target: { value: '<p>x</p>' } });
    fireEvent.click(saveBtn());
    expect(within(screen.getByRole('dialog')).getByLabelText('What changed? (optional)')).toHaveAttribute('maxlength', '200');
  });

  it('previews an older revision read-only with a banner, and goes back to editing', async () => {
    await api.adminSaveContentBody('content-r1', '<p>second</p>', 'Second');
    open('/admin/content/content-r1/edit');
    await frame();
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Preview r1' }));
    const banner = await screen.findByText(/Previewing/);
    expect(banner.closest('div')).toHaveTextContent('r1');
    expect(banner.closest('div')).toHaveTextContent('read-only');
    expect(screen.getByTitle('Preview of r1')).toHaveAttribute('srcdoc', expect.stringContaining('Lab Mac setup'));
    expect(saveBtn()).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Back to editing' }));
    expect(screen.queryByTitle('Preview of r1')).toBeNull();
    expect(screen.queryByText(/Previewing/)).toBeNull();
  });

  it('asks before leaving with unsaved changes', async () => {
    const router = open('/admin/content/content-r1/edit');
    const f = await frame();
    await edit(f, 1, 'Unsaved words');
    fireEvent.click(screen.getByRole('link', { name: '← Content' }));
    let dlg = await screen.findByRole('dialog', { name: 'Leave without saving?' });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Cancel' }));
    expect(router.state.location.pathname).toBe('/admin/content/content-r1/edit');
    expect(saveBtn()).toBeEnabled();
    fireEvent.click(screen.getByRole('link', { name: '← Content' }));
    dlg = await screen.findByRole('dialog', { name: 'Leave without saving?' });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Leave' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/content'));
  });

  it('leaves freely when nothing changed, and asks the browser before closing the tab when dirty', async () => {
    const router = open('/admin/content/content-r1/edit');
    const f = await frame();
    const clean = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(clean);
    expect(clean.defaultPrevented).toBe(false);
    await edit(f, 1, 'Dirty');
    const dirty = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(dirty);
    expect(dirty.defaultPrevented).toBe(true);
    await edit(f, 1, 'Fictional mock content.');
    fireEvent.click(screen.getByRole('link', { name: '← Content' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/content'));
  });

  it('archived cohort: read-only notice, no Save, no Restore, history can still be previewed', async () => {
    open('/admin/content/content-t9/edit');
    expect(await screen.findByText(/archived, so this content is read-only/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Simple' })).toBeNull();
    expect(screen.queryByTitle('Page editor')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    expect(await screen.findByRole('button', { name: 'Preview v1' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Restore/ })).toBeNull();
  });

  it('tutorial: shows versions as vN and offers to update other cohorts after saving', async () => {
    open('/admin/content/content-t1/edit');
    const f = await frame();
    await edit(f, 1, 'Tutorial text changed');
    fireEvent.click(saveBtn());
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved as v3.')).toBeInTheDocument();
    const prompt = await screen.findByRole('dialog', { name: 'Update other cohorts to v3?' });
    fireEvent.click(within(prompt).getByRole('button', { name: 'Not now' }));
    fireEvent.click(screen.getByRole('button', { name: 'History' }));
    const v3 = await screen.findByRole('listitem', { name: 'v3' });
    expect(v3).toHaveTextContent('current');
    expect(screen.getByRole('listitem', { name: 'v1' })).toHaveTextContent('used by 1 cohort');
    // restore v2: only this link moves, no new version
    fireEvent.click(screen.getByRole('button', { name: 'Restore v2' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Restore v2? The current text stays in history.');
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Restore' }));
    expect(await screen.findByText('Restored v2.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('listitem', { name: 'v2' })).toHaveTextContent('current');
  });

  it('shows an unknown item as an error with a way back', async () => {
    open('/admin/content/nope/edit');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Content' })).toBeInTheDocument();
  });
});

describe('Edit content entry points', () => {
  it('Admin › Content rows have an Edit content action for every kind', async () => {
    const router = open('/admin/content');
    await screen.findByText('Tutorial 1 — Demo game');
    for (const t of ['Tutorial 1 — Demo game', 'Week 2 slides — Layouts', 'Lab Mac setup']) {
      expect(await screen.findByRole('button', { name: `Edit content of ${t}` })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Edit content of Lab Mac setup' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/content/content-r1/edit'));
  });

  it('the Library view links each cohort link to its editor', async () => {
    open('/admin/content');
    fireEvent.click(await screen.findByRole('button', { name: 'Library' }));
    const link = await screen.findByRole('link', { name: 'Edit content of Tutorial 1 — Demo game (25.2)' });
    expect(link).toHaveAttribute('href', '/admin/content/content-t1/edit');
  });
});
