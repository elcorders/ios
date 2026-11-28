import { test, expect } from '@playwright/test';
import { cohortId, createUser, serviceClient, userClient } from './helpers/admin';
import { accessTokenOf, addPasskeyOnSetup, addVirtualAuthenticator, blockOtpMail, signInWithEmailCode } from './helpers/flows';

// S25 on ios-dev: Simple-mode edit of a published tutorial (new library version, student sees it, rollback),
// Advanced edit of a resource (revisions r1..r3), and the revisions table staying closed to students.

const page = (marker: string) => `<!doctype html><html><head><title>E2E editor</title></head><body><h1>E2E heading</h1><p>${marker}</p></body></html>`;

test('content editor: simple edit makes v2, student sees it, restore v1; resource advanced edit and restore', async ({ browser }) => {
  const admin = await createUser(200, { admin: true, enrol: false });
  const student = await createUser(201);
  const sb = serviceClient();
  const main = await cohortId();
  const suffix = Date.now().toString(36);
  const tutorialTitle = `E2E Editor tutorial ${suffix}`;
  const resourceTitle = `E2E Editor resource ${suffix}`;

  const aCtx = await browser.newContext();
  const a = await aCtx.newPage();
  await addVirtualAuthenticator(aCtx, a);
  await blockOtpMail(a);
  await signInWithEmailCode(a, admin.email);
  await addPasskeyOnSetup(a);
  const asAdmin = userClient(await accessTokenOf(a));

  const sCtx = await browser.newContext();
  const s = await sCtx.newPage();
  await addVirtualAuthenticator(sCtx, s);
  await signInWithEmailCode(s, student.email);
  await addPasskeyOnSetup(s);
  const asStudent = userClient(await accessTokenOf(s));

  try {
    // A published tutorial in 25.2.
    const created = await asAdmin.rpc('admin_upsert_content', {
      p_id: null, p_kind: 'tutorial', p_cohort_id: main, p_title: tutorialTitle, p_summary: null, p_position: 97,
      p_body_html: page('E2E original text'),
    });
    expect(created.error).toBeNull();
    const tut = created.data as { id: string };
    expect((await asAdmin.rpc('admin_set_content_publish', { p_id: tut.id, p_published_at: new Date(Date.now() - 60_000).toISOString() })).error).toBeNull();
    const seen = async () => ((await asStudent.rpc('get_content', { p_id: tut.id })).data as { body_html: string }).body_html;
    expect(await seen()).toContain('E2E original text');

    // Simple mode: click the paragraph in the sandboxed page, type, save with a note.
    await a.goto('/#/admin/content');
    await a.getByLabel('Cohort').selectOption(main);
    await a.getByRole('button', { name: `Edit content of ${tutorialTitle}` }).click();
    await expect(a.getByRole('heading', { name: tutorialTitle })).toBeVisible();
    const para = a.frameLocator('iframe[title="Page editor"]').locator('p');
    await para.click();
    await expect(para).toHaveAttribute('contenteditable', 'true');
    await a.keyboard.press('End');
    await a.keyboard.type(' plus edit');
    await a.getByRole('heading', { name: tutorialTitle }).click();
    await expect(a.getByText('Unsaved changes')).toBeVisible();
    await a.getByRole('button', { name: 'Save' }).click();
    await a.getByLabel('What changed? (optional)').fill('E2E simple edit');
    await a.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
    await expect(a.getByText('Saved as v2.')).toBeVisible();

    expect(await seen()).toContain('E2E original text plus edit');
    expect(await seen()).toContain('<h1>E2E heading</h1>'); // the rest of the page is untouched

    await a.getByRole('button', { name: 'History' }).click();
    const v2 = a.getByRole('listitem', { name: 'v2' });
    await expect(v2).toContainText('E2E simple edit');
    await expect(v2).toContainText('current');

    // Restore v1: the student sees the old text again; no new version is created.
    await a.getByRole('button', { name: 'Restore v1' }).click();
    await a.getByRole('dialog').getByRole('button', { name: 'Restore' }).click();
    await expect(a.getByText('Restored v1.')).toBeVisible();
    expect(await seen()).toContain('E2E original text</p>');
    expect(await seen()).not.toContain('plus edit');
    const vers = await asAdmin.rpc('admin_list_content_revisions', { p_id: tut.id });
    expect((vers.data as { no: number }[]).map((r) => r.no)).toEqual([2, 1]);

    // A resource: Advanced edit, then restore r1 makes r3 "Restored from r1".
    const res = await asAdmin.rpc('admin_upsert_content', {
      p_id: null, p_kind: 'resource', p_cohort_id: null, p_title: resourceTitle, p_summary: null, p_position: 97,
      p_body_html: page('E2E resource r1'),
    });
    expect(res.error).toBeNull();
    const resId = (res.data as { id: string }).id;
    await a.goto(`/#/admin/content/${resId}/edit`);
    await a.getByRole('button', { name: 'Advanced' }).click();
    const code = a.getByRole('textbox', { name: 'HTML source' });
    await expect(code).toBeVisible();
    await code.click();
    await a.keyboard.press('Control+End');
    await a.keyboard.type('<p>E2E added in code</p>');
    await a.getByRole('button', { name: 'Save' }).click();
    await a.getByLabel('What changed? (optional)').fill('E2E advanced edit');
    await a.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
    await expect(a.getByText('Saved as r2.')).toBeVisible();
    const revs2 = (await asAdmin.rpc('admin_list_content_revisions', { p_id: resId })).data as { no: number; note: string | null; current: boolean }[];
    expect(revs2.map((r) => [r.no, r.note, r.current])).toEqual([[2, 'E2E advanced edit', true], [1, null, false]]);

    await a.getByRole('button', { name: 'History' }).click();
    await a.getByRole('button', { name: 'Restore r1' }).click();
    await a.getByRole('dialog').getByRole('button', { name: 'Restore' }).click();
    await expect(a.getByText('Restored r1.')).toBeVisible();
    const revs3 = (await asAdmin.rpc('admin_list_content_revisions', { p_id: resId })).data as { no: number; note: string | null }[];
    expect(revs3.map((r) => [r.no, r.note])).toEqual([[3, 'Restored from r1'], [2, 'E2E advanced edit'], [1, null]]);
    const body = (await asAdmin.rpc('admin_get_content', { p_id: resId })).data as { body_html: string };
    expect(body.body_html).toContain('E2E resource r1');
    expect(body.body_html).not.toContain('added in code');

    // Students cannot read the revisions table or the admin revision RPCs.
    const direct = await asStudent.from('content_revisions').select('body_html').eq('content_id', resId);
    expect(direct.data ?? []).toHaveLength(0);
    expect(JSON.stringify(direct)).not.toContain('E2E resource r1');
    expect((await asStudent.rpc('admin_list_content_revisions', { p_id: resId })).error?.message).toBe('forbidden');
  } finally {
    // Cleanup (global teardown also removes "E2E …" content; revisions cascade).
    await sb.from('content_items').delete().in('title', [tutorialTitle, resourceTitle]);
    await sb.from('content_library').delete().eq('title', tutorialTitle);
    await aCtx.close();
    await sCtx.close();
  }
});
