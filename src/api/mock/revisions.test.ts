import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../index';
import { resetMockAuth } from './auth';
import { resetMockContent } from './content';

beforeEach(async () => {
  resetMockAuth();
  resetMockContent();
  await api.verifyEmailCode('admin@example.edu', '123456');
});

const list = async (id: string) => {
  const r = await api.adminListContentRevisions(id);
  if (!r.ok) throw new Error(r.error.code);
  return r.data;
};
const body = async (id: string) => {
  const r = await api.adminGetContent(id);
  if (!r.ok) throw new Error(r.error.code);
  return r.data.body_html;
};

describe('mock revisions (S25), resources', () => {
  it('seeds r1 per resource, marked current', async () => {
    const revs = await list('content-r1');
    expect(revs).toHaveLength(1);
    expect(revs[0]).toMatchObject({ no: 1, note: null, current: true, link_count: 0 });
    expect(revs[0]!.size_bytes).toBeGreaterThan(0);
  });

  it('save adds a revision with the note and updates the body; identical body is a no-op', async () => {
    const r = await api.adminSaveContentBody('content-r1', '<p>edited</p>', '  Fixed typo  ');
    expect(r.ok).toBe(true);
    expect(await body('content-r1')).toBe('<p>edited</p>');
    const revs = await list('content-r1');
    expect(revs.map((x) => [x.no, x.note, x.current])).toEqual([[2, 'Fixed typo', true], [1, null, false]]);
    expect(revs[0]!.created_by_name).toBe('Test Admin');
    await api.adminSaveContentBody('content-r1', '<p>edited</p>', 'again');
    expect(await list('content-r1')).toHaveLength(2);
  });

  it('blank note becomes null; note over 200, empty or over-2MB body are invalid_input', async () => {
    await api.adminSaveContentBody('content-r1', '<p>a</p>', '   ');
    expect((await list('content-r1'))[0]!.note).toBeNull();
    for (const [b, n] of [['<p>a2</p>', 'x'.repeat(201)], ['   ', null], ['x'.repeat(2 * 1024 * 1024 + 1), null]] as const) {
      const r = await api.adminSaveContentBody('content-r1', b, n);
      expect(!r.ok && r.error.code).toBe('invalid_input');
    }
    expect(await list('content-r1')).toHaveLength(2);
  });

  it('restore adds a new revision "Restored from rN" (history stays linear); restoring the current one does nothing', async () => {
    const original = await body('content-r1');
    await api.adminSaveContentBody('content-r1', '<p>v2</p>', null);
    const r1 = (await list('content-r1')).find((x) => x.no === 1)!;
    expect((await api.adminRestoreContentRevision('content-r1', r1.id)).ok).toBe(true);
    expect(await body('content-r1')).toBe(original);
    const revs = await list('content-r1');
    expect(revs.map((x) => [x.no, x.note, x.current])).toEqual([[3, 'Restored from r1', true], [2, null, false], [1, null, false]]);
    await api.adminRestoreContentRevision('content-r1', revs[0]!.id);
    expect(await list('content-r1')).toHaveLength(3);
  });

  it('get returns one revision body and rejects another item\'s revision', async () => {
    const r1 = (await list('content-r1'))[0]!;
    const got = await api.adminGetContentRevision('content-r1', r1.id);
    expect(got.ok && got.data.body_html).toContain('Lab Mac setup');
    const wrong = await api.adminGetContentRevision('content-r2', r1.id);
    expect(!wrong.ok && wrong.error.code).toBe('not_found');
    const missing = await api.adminListContentRevisions('nope');
    expect(!missing.ok && missing.error.code).toBe('not_found');
  });

  it('a changed upload through admin_upsert_content adds a revision, an identical one does not', async () => {
    const row = (await api.adminListContent('resource', null));
    const r1 = row.ok ? row.data.find((r) => r.id === 'content-r1')! : null;
    const same = await body('content-r1');
    const up = (b: string) => api.adminUpsertContent({ id: 'content-r1', kind: 'resource', cohort_id: null, title: r1!.title, summary: null, position: 1, body_html: b });
    await up(same);
    expect(await list('content-r1')).toHaveLength(1);
    await up('<p>uploaded</p>');
    expect(await list('content-r1')).toHaveLength(2);
  });

  it('requires an admin', async () => {
    resetMockAuth();
    await api.verifyEmailCode('student001@example.edu', '123456');
    const r = await api.adminSaveContentBody('content-r1', '<p>x</p>', null);
    expect(!r.ok && r.error.code).toBe('forbidden');
  });
});

describe('mock revisions (S25), tutorials and materials use library versions', () => {
  it('lists versions with link counts and marks this link\'s version current', async () => {
    const revs = await list('content-t1');
    expect(revs.map((x) => [x.no, x.current, x.link_count])).toEqual([[2, true, 1], [1, false, 1]]);
    expect(revs[0]!.note).toBe('Fixed the counter reset');
  });

  it('save makes a new version with the note and moves only this link', async () => {
    const r = await api.adminSaveContentBody('content-t1', '<p>t1 new</p>', 'Reworded');
    expect(r.ok && r.data.version_no).toBe(3);
    const lib = await api.adminGetLibrary('lib-content-t1');
    expect(lib.ok && lib.data.links.map((l) => [l.cohort_code, l.version_no]).sort()).toEqual([['25.1', 1], ['25.2', 3]]);
    const revs = await list('content-t1');
    expect(revs[0]).toMatchObject({ no: 3, note: 'Reworded', current: true, link_count: 1 });
    // no change: no new version
    await api.adminSaveContentBody('content-t1', '<p>t1 new</p>', null);
    expect(await list('content-t1')).toHaveLength(3);
  });

  it('restore moves only this link to the version, without creating one', async () => {
    const v1 = (await list('content-t1')).find((x) => x.no === 1)!;
    const r = await api.adminRestoreContentRevision('content-t1', v1.id);
    expect(r.ok && r.data.version_no).toBe(1);
    expect(await list('content-t1')).toHaveLength(2);
    const lib = await api.adminGetLibrary('lib-content-t1');
    expect(lib.ok && lib.data.links.map((l) => [l.cohort_code, l.version_no]).sort()).toEqual([['25.1', 1], ['25.2', 1]]);
  });

  it('an archived cohort cannot be saved or restored', async () => {
    const v = (await list('content-t1-old'))[0]!;
    const s = await api.adminSaveContentBody('content-t1-old', '<p>x</p>', null);
    expect(!s.ok && s.error.code).toBe('cohort_archived');
    const r = await api.adminRestoreContentRevision('content-t1-old', v.id);
    expect(!r.ok && r.error.code).toBe('cohort_archived');
    expect((await api.adminListContentRevisions('content-t1-old')).ok).toBe(true);
  });
});
