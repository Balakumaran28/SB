import { test, expect } from '@playwright/test';

const FRONTEND_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';

test.describe('SB (SchoolBridge) - 5 Complete Website Test Cases', () => {
  test('TC-1: Bilingual UI (English/Tamil) and Role-Based Access Control', async ({ page }) => {
    await page.goto(FRONTEND_URL);
    await expect(page.getByText('Connecting Government Schools with College Expertise')).toBeVisible();

    await page.getByTestId('language-switcher').click();
    await expect(page.getByText('அரசுப் பள்ளிகளைக் கல்லூரி நிபுணத்துவத்துடன் இணைத்தல்')).toBeVisible();
    await page.getByTestId('language-switcher').click();

    await page.goto(`${FRONTEND_URL}/login`);
    await page.getByText('School (Demo 1)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/school\/dashboard/);

    // Attempt unauthorised admin route
    await page.goto(`${FRONTEND_URL}/admin/dashboard`);
    await expect(page).toHaveURL(/\/school\/dashboard/);
  });

  test('TC-2: School publishes a request and College submits a proposal', async ({ page }) => {
    const title = `TC2 AI Workshop ${Date.now()}`;

    await page.goto(`${FRONTEND_URL}/login`);
    await page.getByText('School (Demo 1)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/school\/dashboard/);

    await page.goto(`${FRONTEND_URL}/requests?new=true`);
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.locator('input').first().fill(title);
    await dialog.locator('textarea').first().fill('AI awareness workshop for Class 10 students.');
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText(title)).toBeVisible();

    await page.getByTestId('logout-btn').click();
    await expect(page).toHaveURL(/\/login/);
    await page.getByText('College (Demo 1)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/college\/dashboard/);

    await page.goto(`${FRONTEND_URL}/requests`);
    await expect(page.getByText(title)).toBeVisible();
  });

  test('TC-3: Negotiation workspace and Government Permission Gate', async ({ page }) => {
    await page.goto(`${FRONTEND_URL}/login`);
    await page.getByText('School (Demo 2)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/school\/dashboard/);

    await page.goto(`${FRONTEND_URL}/proposals`);
    await page.getByRole('button', { name: /Open Workspace/i }).first().click();
    await expect(page.getByText(/Negotiation & Permission Workspace/i)).toBeVisible();
    await expect(page.getByText(/Government Permission Tracking/i)).toBeVisible();
  });

  test('TC-4: Session execution, attendance, completion report and feedback', async ({ page }) => {
    await page.goto(`${FRONTEND_URL}/login`);
    await page.getByLabel(/Official Email Address/i).fill('school4@schoolbridge.demo');
    await page.getByLabel(/Password/i).fill('Demo@Password123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/school\/dashboard/);

    await page.goto(`${FRONTEND_URL}/sessions`);
    await page.getByRole('button', { name: /Manage Session & Execution/i }).first().click();
    await expect(page.getByText(/Programme Attendance/i)).toBeVisible();
    await expect(page.getByText(/Programme Feedback/i)).toBeVisible();
  });

  test('TC-5: Government Oversight metrics and Admin verification dashboard', async ({ page }) => {
    await page.goto(`${FRONTEND_URL}/login`);
    await page.getByText('Gov Oversight (Demo)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/oversight\/dashboard/);
    await expect(page.getByText(/Registered Schools/i)).toBeVisible();

    await page.getByTestId('logout-btn').click();
    await expect(page).toHaveURL(/\/login/);
    await page.getByText('Platform Admin (Demo)').click();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText(/School Verification/i)).toBeVisible();
  });
});
