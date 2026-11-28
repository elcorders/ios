import { test, expect } from '@playwright/test';

test('admin edits text in the page, saves a revision with a note, then restores r1', async ({ page }) => {
  await page.goto('/#/login');
  await page.getByRole('tab', { name: 'Email code' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('admin@example.edu');
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.getByLabel('6-digit code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();

  await page.goto('/#/admin/content');
  await page.getByRole('button', { name: 'Edit content of Lab Mac setup' }).click();
  await expect(page.getByRole('heading', { name: 'Lab Mac setup' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();

  // Simple mode: click the paragraph inside the sandboxed page and type.
  const frame = page.frameLocator('iframe[title="Page editor"]');
  const para = frame.locator('p');
  await para.click();
  await expect(para).toHaveAttribute('contenteditable', 'true');
  await page.keyboard.press('End');
  await page.keyboard.type(' Now with more words.');
  await page.getByRole('heading', { name: 'Lab Mac setup' }).click(); // leaves the paragraph (blur)
  await expect(page.getByText('Unsaved changes')).toBeVisible();

  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByLabel('What changed? (optional)').fill('Added a sentence');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved as r2.')).toBeVisible();

  await page.getByRole('button', { name: 'History' }).click();
  await expect(page.getByRole('listitem', { name: 'r2' })).toContainText('Added a sentence');
  await page.getByRole('button', { name: 'Preview r1' }).click();
  await expect(page.getByText(/Previewing/)).toBeVisible();
  await expect(page.locator('iframe[title="Page editor"]')).toBeHidden();
  await expect(page.frameLocator('iframe[title="Preview of r1"]').locator('p')).toHaveText('Fictional mock content.');
  await page.getByRole('button', { name: 'Back to editing' }).click();

  await page.getByRole('button', { name: 'Restore r1' }).click();
  await expect(page.getByRole('dialog')).toContainText('Restore r1? The current text stays in history.');
  await page.getByRole('dialog').getByRole('button', { name: 'Restore' }).click();
  await expect(page.getByText('Restored r1.')).toBeVisible();
  await expect(page.getByRole('listitem', { name: 'r3' })).toContainText('Restored from r1');
});

test('Advanced mode: CodeMirror source beside a live preview, phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/login');
  await page.getByRole('tab', { name: 'Email code' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('admin@example.edu');
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.getByLabel('6-digit code').fill('123456');
  await page.getByRole('button', { name: 'Verify code' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();

  await page.goto('/#/admin/content/content-r2/edit');
  await page.getByRole('button', { name: 'Advanced' }).click();
  const code = page.getByRole('textbox', { name: 'HTML source' });
  await expect(code).toBeVisible();
  await code.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type('<p>Added in code</p>');
  await expect(page.frameLocator('iframe[title="Live preview"]').getByText('Added in code')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();
  // No horizontal scrolling of the page at 390 px.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
