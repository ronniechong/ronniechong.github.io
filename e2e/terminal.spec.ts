import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';

// xterm.js renders the visible buffer into .xterm-rows; the hidden input
// textarea is where keyboard events must land.
async function runCommand(page: Page, command: string): Promise<void> {
  await page.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type(command);
  await page.keyboard.press('Enter');
}

async function terminalText(page: Page): Promise<string> {
  return page.locator('.xterm-rows').innerText();
}

test.describe('terminal', () => {
  test('boots with the welcome message', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.xterm-rows')).toContainText(
      "Oh hi, internet dweller. Type 'help' to get started",
    );
  });

  test('help lists the available commands', async ({ page }) => {
    await page.goto('/');
    await runCommand(page, 'help');
    await expect(page.locator('.xterm-rows')).toContainText(
      'list available commands',
    );
    await expect(page.locator('.xterm-rows')).toContainText(
      'live commit/issue stats',
    );
    await expect(page.locator('.xterm-rows')).toContainText('whoami');
  });

  test('reports unknown commands', async ({ page }) => {
    await page.goto('/');
    await runCommand(page, 'bogus-command');
    await expect(page.locator('.xterm-rows')).toContainText(
      'command not found: bogus-command',
    );
  });

  test('ls and cd traverse the virtual filesystem', async ({ page }) => {
    await page.goto('/');

    await runCommand(page, 'ls');
    await expect(page.locator('.xterm-rows')).toContainText('pages');
    await expect(page.locator('.xterm-rows')).toContainText('projects');

    await runCommand(page, 'cd pages');
    await expect(page.locator('.xterm-rows')).toContainText('~/pages');

    await runCommand(page, 'ls');
    await expect(page.locator('.xterm-rows')).toContainText('about.md');

    await runCommand(page, 'cat about.md');
    await expect(page.locator('.xterm-rows')).toContainText('About Me');
  });

  test('tab completion expands partial commands and paths', async ({
    page,
  }) => {
    await page.goto('/');

    await page.locator('.xterm-helper-textarea').focus();
    await page.keyboard.type('ca');
    await page.keyboard.press('Tab');
    // 'ca' completes to 'cat '; running it with no args prints the usage hint.
    await page.keyboard.press('Enter');
    await expect(page.locator('.xterm-rows')).toContainText(
      'cat: missing file name',
    );

    await page.locator('.xterm-helper-textarea').focus();
    await page.keyboard.type('cd pr');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('.xterm-rows')).toContainText('~/projects');
  });

  test('arrow up recalls the previous command', async ({ page }) => {
    await page.goto('/');

    await runCommand(page, 'whoami');
    await expect(page.locator('.xterm-rows')).toContainText('tech perp');

    await page.locator('.xterm-helper-textarea').focus();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');

    // The command's output is written asynchronously, so poll for the count
    // instead of reading the buffer immediately.
    await expect
      .poll(async () => {
        const text = await terminalText(page);
        return text.match(/tech perp/g)?.length ?? 0;
      })
      .toBe(2);
  });

  test('gui command navigates to the clickable UI', async ({ page }) => {
    await page.goto('/');
    await runCommand(page, 'gui');
    await expect(page).toHaveURL(/\/app$/);
    await expect(
      page.getByText('Pick a page below, or head back to the terminal.'),
    ).toBeVisible();
  });

  test('terminal state survives a round-trip to the GUI', async ({ page }) => {
    await page.goto('/');

    await runCommand(page, 'cd projects');
    await expect(page.locator('.xterm-rows')).toContainText('~/projects');

    await runCommand(page, 'gui');
    await expect(page).toHaveURL(/\/app$/);
    await expect(
      page.getByRole('link', { name: '← Back to terminal' }),
    ).toBeVisible();

    await page.getByRole('link', { name: '← Back to terminal' }).click();
    await expect(page).toHaveURL(/\/$/);
    // The cwd survived: the prompt still points at ~/projects.
    await expect(page.locator('.xterm-rows')).toContainText('~/projects');
  });
});
