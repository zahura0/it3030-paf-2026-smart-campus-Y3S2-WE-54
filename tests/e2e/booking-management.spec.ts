import { expect, test, type Page } from '@playwright/test';

type Booking = {
  id: number;
  bookingCode: string;
  studentName: string;
  studentId: string;
  studentEmail: string;
  faculty: string;
  resourceName: string;
  resourceCode: string;
  date: string;
  startTime: string;
  endTime: string;
  participants: number;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'CANCELLED' | 'CONFLICT' | 'COMPLETED';
};

const resourcesPayload = [
  {
    id: 1,
    name: 'Main Hall A',
    resourceCode: 'LH-001',
    category: 'Lecture Halls & Rooms',
    building: 'Main Building',
    floor: '1',
    capacity: 120,
    status: 'AVAILABLE',
    imageUrl: null,
  },
];

function setAuthStorage(page: Page, user: Record<string, unknown>, token: string) {
  return page.addInitScript(
    ({ initUser, initToken }) => {
      localStorage.setItem('user', JSON.stringify(initUser));
      localStorage.setItem('token', initToken);
    },
    { initUser: user, initToken: token }
  );
}

function attachBookingApiMocks(page: Page, state: { bookings: Booking[] }) {
  page.route('**/api/resources', async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fallback();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(resourcesPayload),
    });
  });

  page.route('**/api/bookings', async (route) => {
    const method = route.request().method();

    if (method === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.bookings),
      });
      return;
    }

    if (method === 'POST') {
      const payload = route.request().postDataJSON();

      const created: Booking = {
        id: state.bookings.length + 1,
        bookingCode: `BK-2026-${String(state.bookings.length + 1).padStart(3, '0')}`,
        studentName: 'Student Booker',
        studentId: 'IT12345678',
        studentEmail: 'student.booker@campus.edu',
        faculty: 'Faculty of Computing',
        resourceName: 'Main Hall A',
        resourceCode: 'LH-001',
        date: payload.date,
        startTime: payload.startTime,
        endTime: payload.endTime,
        participants: 0,
        purpose: payload.purpose,
        status: 'PENDING',
      };

      state.bookings.push(created);

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(created),
      });
      return;
    }

    await route.fallback();
  });

  page.route('**/api/bookings/*/status', async (route) => {
    if (route.request().method() !== 'PATCH') {
      await route.fallback();
      return;
    }

    const payload = route.request().postDataJSON();
    const url = new URL(route.request().url());
    const parts = url.pathname.split('/').filter(Boolean);
    const bookingId = Number(parts[parts.length - 2]);

    const idx = state.bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) {
      await route.fulfill({ status: 404, contentType: 'text/plain', body: 'Booking not found' });
      return;
    }

    state.bookings[idx] = {
      ...state.bookings[idx],
      status: payload.status,
    };

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state.bookings[idx]),
    });
  });
}

async function gotoWithRetry(page: Page, url: string, maxAttempts = 5) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20_000 });
      return;
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) break;
      await page.waitForTimeout(600);
    }
  }

  throw lastError;
}

test('student books a resource and admin approves it', async ({ browser }) => {
  const state = {
    bookings: [] as Booking[],
  };

  const studentContext = await browser.newContext();
  const studentPage = await studentContext.newPage();

  await setAuthStorage(
    studentPage,
    {
      id: 201,
      fullName: 'Student Booker',
      studentEmail: 'student.booker@campus.edu',
      role: 'STUDENT',
    },
    'student.jwt.token'
  );

  attachBookingApiMocks(studentPage, state);

  await gotoWithRetry(studentPage, '/resources');
  await studentPage.getByRole('button', { name: 'Lecture Halls & Rooms' }).click();
  await studentPage.getByRole('button', { name: 'Reserve Now' }).first().click();

  await studentPage.locator('input[type="date"]').fill('2026-05-10');
  await studentPage.locator('input[type="time"]').first().fill('09:00');
  await studentPage.locator('input[type="time"]').nth(1).fill('11:00');
  await studentPage.getByPlaceholder('Briefly explain why you need this resource').fill('Final year presentation rehearsal.');
  await studentPage.getByRole('button', { name: 'Submit Booking' }).click();

  await expect(studentPage.getByText('Booking request created (BK-2026-001)')).toBeVisible();
  await expect.poll(() => state.bookings.length).toBe(1);
  await expect.poll(() => state.bookings[0]?.status).toBe('PENDING');

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();

  await setAuthStorage(
    adminPage,
    {
      id: 1,
      fullName: 'Admin User',
      studentEmail: 'admin@campus.edu',
      role: 'ADMIN',
    },
    'admin.jwt.token'
  );

  attachBookingApiMocks(adminPage, state);

  await gotoWithRetry(adminPage, '/admin/bookings');

  const row = adminPage.locator('tr', { hasText: 'BK-2026-001' });
  await expect(row).toBeVisible();
  await expect(row.getByText('Pending')).toBeVisible();

  await row.getByRole('button', { name: 'Approve' }).click();

  await expect(adminPage.getByText('Booking approved successfully')).toBeVisible();
  await expect(row.getByText('Approved')).toBeVisible();
  await expect.poll(() => state.bookings[0]?.status).toBe('APPROVED');

  await studentContext.close();
  await adminContext.close();
});
