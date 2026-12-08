// The Mail widget: each account's unread count from /api/mail (the demo makes the counts up in the settings' order: the
// first account has 3 and 1 in its two folders, the second none, the third 12), the accounts a widget lists, the folders
// option, and what it says when the section is off.
const { test, expect } = require('@playwright/test');

const accounts = [
  { name: 'Work', host: 'imap.example.test', username: 'me@example.test', folders: 'INBOX, Clients' },
  { name: 'Home', host: 'imap.example.test', username: 'home@example.test' },
];
const config = (options = {}, mail = { enabled: true, accounts }, display = { language: 'en' }) => ({
  night: { enabled: false }, rules: [], shortcuts: [], display, mail,
  pages: [{ id: 'one', title: 'One', widgets: [{ id: 'ml', type: 'mail', x: 0, y: 0, w: 5, h: 4, options }] }],
});

async function open(page, cfg) {
  await page.goto('/panel/');
  await page.evaluate((c) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
  }, cfg);
  await page.reload();
}

test('each account gets its unread count, a folder line when it counts several, and the title the total', async ({ page }) => {
  await open(page, config());
  const work = page.locator('.w-mail .ml-acct');
  await expect(work.locator('.ml-row:not(.ml-folder) .ml-name')).toHaveText('Work');
  await expect(work.locator('.ml-row:not(.ml-folder) .ml-count')).toHaveText('4');
  await expect(work.locator('.ml-folder .ml-name')).toHaveText(['INBOX', 'Clients']);
  await expect(work.locator('.ml-folder .ml-count')).toHaveText(['3', '1']);
  await expect(page.locator('.w-mail .w-sub')).toHaveText('4 unread');
  // never the server or the user name
  await expect(page.locator('.w-mail')).not.toContainText('example.test');
});

test('a widget shows only the accounts it lists, and can leave the folder lines out', async ({ page }) => {
  await open(page, config({ accounts: 'home' }));
  await expect(page.locator('.w-mail .ml-row .ml-name')).toHaveText(['Home']);
  await open(page, config({ folders: false }));
  await expect(page.locator('.w-mail .ml-folder')).toHaveCount(0);
});

test('with the section off, or no accounts, the widget says where to set it up', async ({ page }) => {
  await open(page, config({}, { enabled: false, accounts }));
  await expect(page.locator('.w-mail .empty')).toHaveText('Turn on Mail in Settings › General');
  await open(page, config({}, { enabled: true, accounts: [] }));
  await expect(page.locator('.w-mail .empty')).toHaveText('No accounts. Add them in Settings › General › Mail');
});

test('it speaks the panel language', async ({ page }) => {
  await open(page, config({}, undefined, { language: 'es' }));
  await expect(page.locator('.w-mail .w-title')).toContainText('Correo');
  await expect(page.locator('.w-mail .w-sub')).toHaveText('4 sin leer');
});
