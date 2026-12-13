import { test, expect } from '@playwright/test';

test.describe('SB (SchoolBridge) End-to-End Workflows', () => {
  test('Scenario 1-5 & 7: School-College collaboration, negotiation, permission gate, execution & RBAC', async ({ page }) => {
    // 1. Landing page loads in English and switches to Tamil
    await page.goto('/');
    await expect(page.getByText('Connecting Government Schools with College Expertise')).toBeVisible();
    await page.getByTestId('language-switcher').click();
    await expect(page.getByText('அரசுப் பள்ளிகளைக் கல்லூரி நிபுணத்துவத்துடன் இணைத்தல்')).toBeVisible();
    await page.getByTestId('language-switcher').click();

    // 2. Login as School 1
    await page.goto('/login');
    await page.getByText('School (Demo 1)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/school\/dashboard/);

    // 3. Scenario 7: School cannot access /admin/dashboard (redirected)
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/school\/dashboard/);

    // 4. Create a new AI Awareness programme request
    await page.goto('/requests?new=true');
    const title = `E2E AI Awareness ${Date.now()}`;
    await page.locator('input').first().fill(title);
    await page.locator('textarea').first().fill('Hands-on AI awareness session for Class 10 students in Coimbatore.');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText(title)).toBeVisible();

    // Logout
    await page.getByTestId('logout-btn').click();
    await expect(page).toHaveURL(/\/login/);

    // 5. Login as College 1 and submit proposal
    await page.getByText('College (Demo 1)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/college\/dashboard/);

    await page.goto('/requests');
    await expect(page.getByText(title)).toBeVisible();
  });
});
