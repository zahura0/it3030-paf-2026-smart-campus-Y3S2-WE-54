import { expect, test } from '@playwright/test';

async function fillLoginForm(page: import('@playwright/test').Page, email: string, password: string) {
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[placeholder="Enter your password"]').fill(password);
}

async function fillSignupStepOne(page: import('@playwright/test').Page) {
  await page.locator('input[name="fullName"]').fill('Test Student');
  await page.locator('input[name="studentEmail"]').fill('student1@campus.edu');
  await page.locator('select[name="faculty"]').selectOption('Faculty of Computing');
  await page.locator('select[name="programme"]').selectOption('BSc (Hons) in Information Technology');
  await page.locator('input[name="studentId"]').fill('12345678');
  await page.locator('input[name="contactNumber"]').fill('771234567');
  await page.locator('input[name="password"]').fill('Pass1234!');
  await page.locator('input[name="confirmPassword"]').fill('Pass1234!');
  await page.locator('form input[type="checkbox"]').check();
}

test.describe('Authentication flows', () => {
  test('login succeeds for student and stores auth state', async ({ page }) => {
    let capturedPayload: { email?: string; password?: string } = {};

    await page.route('**/api/auth/login', async (route) => {
      capturedPayload = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          token: 'jwt.student.token',
          user: {
            id: 101,
            fullName: 'Student User',
            email: 'student1@campus.edu',
            role: 'STUDENT',
          },
        }),
      });
    });

    await page.goto('/login');
    await fillLoginForm(page, 'student1@campus.edu', 'Pass1234!');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByText('Reserve Campus')).toBeVisible();

    expect(capturedPayload.email).toBe('student1@campus.edu');
    expect(capturedPayload.password).toBeTruthy();
    expect(capturedPayload.password).not.toBe('Pass1234!');
    expect((capturedPayload.password || '').length).toBe(64);

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBe('jwt.student.token');

    const role = await page.evaluate(() => {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw).role : null;
    });
    expect(role).toBe('STUDENT');
  });

  test('login failure shows error toast and stays on login', async ({ page }) => {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'text/plain',
        body: 'Invalid credentials',
      });
    });

    await page.goto('/login');
    await fillLoginForm(page, 'student1@campus.edu', 'wrong-password');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Sign in failed: Invalid credentials')).toBeVisible();
  });

  test('admin login redirects to admin dashboard', async ({ page }) => {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          token: 'jwt.admin.token',
          user: {
            id: 1,
            fullName: 'Admin User',
            email: 'admin@campus.edu',
            role: 'ADMIN',
          },
        }),
      });
    });

    await page.goto('/login');
    await fillLoginForm(page, 'admin@campus.edu', 'AdminPass123!');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('signup succeeds with two-step flow and image upload', async ({ page }) => {
    await page.route('**/api/auth/signup', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/plain',
        body: 'ok',
      });
    });

    await page.goto('/signup');
    await fillSignupStepOne(page);
    await page.getByRole('button', { name: 'Next Step' }).click();

    await expect(page.getByRole('heading', { name: 'Upload Student ID' })).toBeVisible();

    await page.locator('#idUpload').setInputFiles({
      name: 'student-id.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9W0R9NQAAAAASUVORK5CYII=', 'base64'),
    });

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByRole('heading', { name: 'Account Request Submitted!' })).toBeVisible();
    await expect(page.getByText('Status: Pending Review')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to Login' })).toBeVisible();
  });

  test('signup shows backend error on step 2 failure', async ({ page }) => {
    await page.route('**/api/auth/signup', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'text/plain',
        body: 'Email already exists',
      });
    });

    await page.goto('/signup');
    await fillSignupStepOne(page);
    await page.getByRole('button', { name: 'Next Step' }).click();

    await page.locator('#idUpload').setInputFiles({
      name: 'student-id.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9W0R9NQAAAAASUVORK5CYII=', 'base64'),
    });

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByText('Signup failed: Email already exists')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Upload Student ID' })).toBeVisible();
  });
});
