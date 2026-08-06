import { expect, test } from './fixtures';

test.describe('GUI', () => {
  test('menu navigates through pages and back', async ({ page }) => {
    await page.goto('/app');

    await expect(
      page.getByText('Pick a page below, or head back to the terminal.'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'About' }).click();
    await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible();

    await page.getByRole('link', { name: '← Back to menu' }).click();
    await expect(
      page.getByText('Pick a page below, or head back to the terminal.'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();

    await page.getByRole('link', { name: '← Back to terminal' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.xterm-rows')).toContainText(
      "Oh hi, internet dweller. Type 'help' to get started",
    );
  });

  test('deep links render directly', async ({ page }) => {
    await page.goto('/app/about');
    await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible();

    await page.goto('/app/resume');
    await expect(page.getByRole('heading', { name: 'Resume' })).toBeVisible();
  });

  test('unknown routes show the 404 page', async ({ page }) => {
    await page.goto('/app/this-does-not-exist');
    await expect(
      page.getByRole('heading', { name: /You broke me/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: '← Back to menu' }),
    ).toBeVisible();
  });

  test('projects render every card with its external link', async ({
    page,
  }) => {
    await page.goto('/app/projects');
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();

    // The newest project (Train Tracker) is first; its link opens externally.
    const trainTracker = page.getByRole('link', { name: 'Train Tracker' });
    await expect(trainTracker).toBeVisible();
    await expect(trainTracker).toHaveAttribute('target', '_blank');
    await expect(trainTracker).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
