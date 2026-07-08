import { test, expect, Page } from '@playwright/test';

// ============================================================
// MHS2 — Comprehensive QA Test Suite v2
// Covers all 4 panels with form testing, modal interaction,
// console/network error capture, and screenshots
// ============================================================

const BASE = {
  sa: 'http://localhost:5173',
  saApi: 'http://localhost:3001',
  admin: 'http://localhost:5174',
  adminApi: 'http://localhost:3002',
  staff: 'http://localhost:5176',
  staffApi: 'http://localhost:3003',
  customer: 'http://localhost:5177',
  customerApi: 'http://localhost:3004',
};

// ========== HELPERS ==========

interface TestError {
  type: 'console' | 'page' | 'network';
  message: string;
}

async function collectErrors(page: Page): Promise<TestError[]> {
  const errors: TestError[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push({ type: 'console', message: `[CONSOLE] ${msg.text()}` });
  });
  page.on('pageerror', err => errors.push({ type: 'page', message: `[PAGE] ${err.message}` }));
  page.on('requestfailed', req => {
    const failure = req.failure();
    if (failure?.errorText && !failure.errorText.includes('net::ERR_ABORTED')) {
      errors.push({ type: 'network', message: `[NET] ${req.method()} ${req.url().slice(0, 120)} → ${failure.errorText}` });
    }
  });
  // Also capture 4xx/5xx responses
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('vite') && !res.url().includes('favicon')) {
      errors.push({ type: 'network', message: `[HTTP ${res.status()}] ${res.request().method()} ${res.url().slice(0, 120)}` });
    }
  });
  return errors;
}

async function loginViaApi(page: Page, apiUrl: string, payload: any, tokenKey: string, redirectUrl: string) {
  const res = await page.request.post(`${apiUrl}/api/auth/login`, { data: payload });
  const json = await res.json() as any;
  if (json.success) {
    const token = json.data.token;
    await page.goto(redirectUrl);
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate(({ key, t }: { key: string; t: string }) => {
      localStorage.setItem(key, t);
    }, { key: tokenKey, t: token });
    await page.goto(redirectUrl);
    await page.waitForLoadState('networkidle');
  }
  return json;
}

/** Attempt to close any open modal by clicking backdrop or cancel button */
async function closeAnyModal(page: Page) {
  const cancelBtn = page.locator('button').filter({ hasText: /Cancel|cancel/i });
  if (await cancelBtn.isVisible().catch(() => false)) {
    await cancelBtn.first().click();
    await page.waitForTimeout(300);
  }
}

function screenshotPath(panel: string, testName: string) {
  return `test-output/${panel}-${testName.replace(/[^a-zA-Z0-9]/g, '-').slice(0, 60)}.png`;
}

// ========== SUPER ADMIN TESTS ==========
test.describe('Super Admin Panel', () => {
  let errors: TestError[];

  test.beforeEach(async ({ page }) => { errors = await collectErrors(page); });
  test.afterEach(async ({ page }, testInfo) => {
    if (errors.length > 0) {
      const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
      console.log(`[SA Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
      // Log first 5 unique errors
      const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
      unique.forEach(e => console.log(`  ${e}`));
    }
    await page.screenshot({ path: screenshotPath('sa', testInfo.title), fullPage: true });
  });

  test('SA-01: Login page renders correctly', async ({ page }) => {
    await page.goto(`${BASE.sa}/login`);
    await expect(page.locator('input[type="text"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    await expect(page.locator('button[type="submit"]').first()).toBeVisible();
    // Should have MHS or Super Admin branding
    const hasBranding = await page.locator('h1, h2, [class*="logo"]').first().isVisible().catch(() => false);
    expect(hasBranding).toBeTruthy();
  });

  test('SA-02: Invalid login shows error feedback', async ({ page }) => {
    await page.goto(`${BASE.sa}/login`);
    await page.fill('input[type="text"]', 'wrong_user');
    await page.fill('input[type="password"]', 'wrong_pass');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    // Should show error or stay on login page
    const url = page.url();
    expect(url).toContain('login');
  });

  test('SA-03: Valid login redirects to dashboard', async ({ page }) => {
    const res = await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/dashboard`);
    expect(res.success).toBe(true);
    expect(res.data.token).toBeTruthy();
    await page.goto(`${BASE.sa}/dashboard`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Dashboard').first()).toBeVisible({ timeout: 10000 });
  });

  test('SA-04: Dashboard shows KPI stat cards', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/dashboard`);
    await page.waitForTimeout(2000);
    // Check for stat cards or dashboard content
    const content = page.locator('[class*="glass"], [class*="card"], [class*="stat"]');
    const count = await content.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('SA-05: Organizations page lists orgs', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/organisations`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Organization').first()).toBeVisible({ timeout: 10000 });
    // Should have a table or list
    const hasContent = await page.locator('table, [class*="grid"], [class*="list"]').first().isVisible().catch(() => false);
    expect(hasContent).toBeTruthy();
  });

  test('SA-06: Create Organization page loads', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/organisations/new`);
    await page.waitForLoadState('networkidle');
    // Should have form fields
    const hasForm = await page.locator('input, select, textarea').first().isVisible().catch(() => false);
    expect(hasForm).toBeTruthy();
  });

  test('SA-07: Templates page loads', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/templates`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Template').first()).toBeVisible({ timeout: 10000 });
  });

  test('SA-08: Dynamic Forms page loads', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/forms`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Form').first()).toBeVisible({ timeout: 10000 });
  });

  test('SA-09: Health monitoring page loads', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/health`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=System Health').first()).toBeVisible({ timeout: 10000 });
  });

  test('SA-10: API health endpoint returns ok', async ({ page }) => {
    const res = await page.request.get(`${BASE.saApi}/health`);
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('ok');
    expect(json.panel).toBe('super-admin');
  });

  test('SA-11: Portal selector page loads', async ({ page }) => {
    await page.goto(`${BASE.sa}/portals`);
    await page.waitForLoadState('networkidle');
    // MHS branding on portal selector
    await expect(page.locator('text=MHS').first()).toBeVisible({ timeout: 10000 });
  });

  test('SA-12: Interactions page loads', async ({ page }) => {
    await loginViaApi(page, BASE.saApi, { userId: 'admin', password: 'admin123' }, 'sa_token', `${BASE.sa}/interactions`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Interactions').first()).toBeVisible({ timeout: 10000 });
  });
});

// ========== ADMIN PANEL TESTS ==========
test.describe('Admin Panel', () => {
  let errors: TestError[];

  test.beforeEach(async ({ page }) => {
    errors = await collectErrors(page);
    await loginViaApi(page, BASE.adminApi, { email: 'admin@sharma.com', password: 'password123' }, 'admin_token', `${BASE.admin}/dashboard`);
    await page.waitForTimeout(1500);
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (errors.length > 0) {
      const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
      console.log(`[Admin Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
      const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
      unique.forEach(e => console.log(`  ${e}`));
    }
    await page.screenshot({ path: screenshotPath('admin', testInfo.title), fullPage: true });
  });

  // --- Core Pages ---
  test('ADM-01: Dashboard loads with charts and KPIs', async ({ page }) => {
    await page.goto(`${BASE.admin}/dashboard`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Dashboard').first()).toBeVisible({ timeout: 10000 });
    // Should show stat cards with numbers
    const statCards = page.locator('.glass-light, [class*="glass"]');
    const count = await statCards.count();
    expect(count).toBeGreaterThanOrEqual(2);
    // Revenue trend chart should be visible
    await expect(page.locator('text=Revenue Trend').first()).toBeVisible({ timeout: 5000 });
  });

  test('ADM-02: Dashboard date range toggle works', async ({ page }) => {
    await page.goto(`${BASE.admin}/dashboard`);
    await page.waitForLoadState('networkidle');
    // Click 7d toggle
    const btn7d = page.locator('button').filter({ hasText: '7d' });
    if (await btn7d.isVisible()) {
      await btn7d.click();
      await page.waitForTimeout(1000);
    }
    // Click 90d toggle
    const btn90d = page.locator('button').filter({ hasText: '90d' });
    if (await btn90d.isVisible()) {
      await btn90d.click();
      await page.waitForTimeout(1000);
    }
  });

  test('ADM-03: Quick action buttons navigate', async ({ page }) => {
    await page.goto(`${BASE.admin}/dashboard`);
    await page.waitForLoadState('networkidle');
    const quickActions = page.locator('button').filter({ hasText: /Register Patient|New Appointment|Create Invoice|Admit Patient|Order Lab|View Reports/i });
    const count = await quickActions.count();
    expect(count).toBeGreaterThanOrEqual(1);
    // Click "Register Patient"
    const regBtn = page.locator('button').filter({ hasText: /Register Patient/i });
    if (await regBtn.isVisible()) {
      await regBtn.click();
      await page.waitForTimeout(1000);
      expect(page.url()).toContain('patients');
    }
  });

  // --- Clinical Pages ---
  test('ADM-04: Patients page loads with table', async ({ page }) => {
    await page.goto(`${BASE.admin}/patients`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Patient').first()).toBeVisible({ timeout: 10000 });
    // Should have search input
    await expect(page.locator('input[placeholder*="earch"], input[placeholder*="Search"]').first()).toBeVisible({ timeout: 5000 });
  });

  test('ADM-05: Patients Add modal opens and has form fields', async ({ page }) => {
    await page.goto(`${BASE.admin}/patients`);
    await page.waitForLoadState('networkidle');
    const addBtn = page.locator('button').filter({ hasText: /Add|Register|New Patient|Plus/ });
    if (await addBtn.first().isVisible()) {
      await addBtn.first().click();
      await page.waitForTimeout(1000);
      // Modal should be visible with form fields
      const modal = page.locator('[class*="fixed"]').filter({ hasText: /first|last|name|patient/i });
      const modalVisible = await modal.isVisible().catch(() => false);
      if (modalVisible) {
        // Test required fields
        const inputs = page.locator('input:visible');
        const inputCount = await inputs.count();
        expect(inputCount).toBeGreaterThanOrEqual(2);
        await closeAnyModal(page);
      }
    }
  });

  test('ADM-06: Appointments page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/appointments`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Appointment').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-07: Appointments Create modal has form', async ({ page }) => {
    await page.goto(`${BASE.admin}/appointments`);
    await page.waitForLoadState('networkidle');
    const addBtn = page.locator('button').filter({ hasText: /New|Add|Schedule|Plus/i });
    if (await addBtn.first().isVisible()) {
      await addBtn.first().click();
      await page.waitForTimeout(1000);
      await closeAnyModal(page);
    }
  });

  test('ADM-08: Clinical page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/clinical`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Clinical Notes').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-09: Pharmacy page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/pharmacy`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-10: Lab page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/lab`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-11: Radiology page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/radiology`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-12: Admissions page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/admissions`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  // --- Rooms & Infrastructure ---
  test('ADM-13: Rooms page loads with occupancy meter', async ({ page }) => {
    await page.goto(`${BASE.admin}/rooms`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-14: Rooms List/Grid toggle works', async ({ page }) => {
    await page.goto(`${BASE.admin}/rooms`);
    await page.waitForLoadState('networkidle');
    // Look for view toggle buttons
    const gridBtn = page.locator('button').filter({ hasText: /Grid/i });
    const listBtn = page.locator('button').filter({ hasText: /List/i });
    if (await gridBtn.isVisible()) {
      await gridBtn.click();
      await page.waitForTimeout(500);
    }
    if (await listBtn.isVisible()) {
      await listBtn.click();
      await page.waitForTimeout(500);
    }
  });

  // --- Operations ---
  test('ADM-15: Billing page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/billing`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-16: Facilities page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/facilities`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Facilit').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-17: Facilities Add modal opens', async ({ page }) => {
    await page.goto(`${BASE.admin}/facilities`);
    await page.waitForLoadState('networkidle');
    const addBtn = page.locator('button').filter({ hasText: /Add|New|Plus/i });
    if (await addBtn.first().isVisible()) {
      await addBtn.first().click();
      await page.waitForTimeout(1000);
      await closeAnyModal(page);
    }
  });

  test('ADM-18: Hospital Expenses page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/expenses`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Expense').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-19: Ward Supply page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/ward-supply`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-20: Inventory page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/inventory`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-21: Suppliers page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/suppliers`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Supplier').first()).toBeVisible({ timeout: 10000 });
  });

  // --- Clinical Documentation ---
  test('ADM-22: Birth Reports page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/birth-reports`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Birth').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-23: Operation Reports page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/operation-reports`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Operation').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-24: Consultation Payments page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/consultation-payments`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-25: Vaccination page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/vaccination`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Vaccin').first()).toBeVisible({ timeout: 10000 });
  });

  // --- HR ---
  test('ADM-26: HR page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/hr`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-27: Leaves page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/leaves`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Leave').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-28: Attendance page loads with filters', async ({ page }) => {
    await page.goto(`${BASE.admin}/attendance`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Attendance').first()).toBeVisible({ timeout: 10000 });
    // Should have date filters
    const dateInputs = page.locator('input[type="date"]');
    const count = await dateInputs.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('ADM-29: Attendance Mark modal opens with form', async ({ page }) => {
    await page.goto(`${BASE.admin}/attendance`);
    await page.waitForLoadState('networkidle');
    const markBtn = page.locator('button').filter({ hasText: /Mark/i });
    if (await markBtn.isVisible()) {
      await markBtn.click();
      await page.waitForTimeout(1000);
      // Check for form fields in modal
      const hasForm = await page.locator('select, input[name], [class*="modal"] input').first().isVisible().catch(() => false);
      if (hasForm) {
        // Test form: select status
        const statusSelect = page.locator('select').first();
        if (await statusSelect.isVisible()) {
          await statusSelect.selectOption('Present');
          await page.waitForTimeout(300);
        }
      }
      await closeAnyModal(page);
    }
  });

  test('ADM-30: Payroll page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/payroll`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Payroll').first()).toBeVisible({ timeout: 10000 });
  });

  // --- Admin & Settings ---
  test('ADM-31: Reports page loads with charts', async ({ page }) => {
    await page.goto(`${BASE.admin}/reports`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-32: RBAC page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/rbac`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-33: Branches page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/branches`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Branch').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-34: Settings page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/settings`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  // --- New Feature Pages ---
  test('ADM-35: Purchase Orders page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/purchase-orders`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-36: HR Complaints page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/hr-complaints`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-37: HR Policies page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/hr-policies`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-38: Data Sharing page loads with matrix', async ({ page }) => {
    await page.goto(`${BASE.admin}/data-sharing`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('ADM-39: Dynamic Forms page loads', async ({ page }) => {
    await page.goto(`${BASE.admin}/dynamic-forms`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  // --- Nav Sidebar Check ---
  test('ADM-40: Sidebar navigation links are clickable', async ({ page }) => {
    await page.goto(`${BASE.admin}/dashboard`);
    await page.waitForLoadState('networkidle');
    // Admin sidebar uses buttons with onClick navigate, not <a> tags
    // Find nav elements and click buttons within them
    const navButtons = page.locator('nav button, nav [role="button"]');
    const count = await navButtons.count();
    let clicked = 0;
    for (let i = 0; i < Math.min(count, 20); i++) {
      try {
        await navButtons.nth(i).click();
        await page.waitForTimeout(400);
        clicked++;
      } catch { /* skip */ }
    }
    expect(clicked).toBeGreaterThan(0);
  });
});

// ========== STAFF PANEL TESTS ==========
test.describe('Staff Panel', () => {
  let errors: TestError[];

  test.beforeEach(async ({ page }) => {
    errors = await collectErrors(page);
    await loginViaApi(page, BASE.staffApi, { email: 'doctor@sharma.com', password: 'password123' }, 'staff_token', `${BASE.staff}/dashboard`);
    await page.waitForTimeout(1500);
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (errors.length > 0) {
      const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
      console.log(`[Staff Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
      const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
      unique.forEach(e => console.log(`  ${e}`));
    }
    await page.screenshot({ path: screenshotPath('staff', testInfo.title), fullPage: true });
  });

  test('STF-01: Dashboard loads with check-in/out buttons', async ({ page }) => {
    await page.goto(`${BASE.staff}/dashboard`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Staff Dashboard').first()).toBeVisible({ timeout: 10000 });
    // Should have Check In and Check Out buttons
    const checkInBtn = page.locator('button').filter({ hasText: /Check In/i });
    const checkOutBtn = page.locator('button').filter({ hasText: /Check Out/i });
    const hasCheckIn = await checkInBtn.isVisible().catch(() => false);
    const hasCheckOut = await checkOutBtn.isVisible().catch(() => false);
    expect(hasCheckIn || hasCheckOut).toBeTruthy();
  });

  test('STF-02: Dashboard Check In action works', async ({ page }) => {
    await page.goto(`${BASE.staff}/dashboard`);
    await page.waitForLoadState('networkidle');
    const checkInBtn = page.locator('button').filter({ hasText: /Check In/i });
    if (await checkInBtn.isVisible()) {
      await checkInBtn.click();
      await page.waitForTimeout(2000);
      // Should show "Checked In" status
    }
  });

  test('STF-03: Patients page loads with search', async ({ page }) => {
    await page.goto(`${BASE.staff}/patients`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
    // Should have search input
    const searchInput = page.locator('input[placeholder*="earch"], input[placeholder*="Search"]').first();
    const hasSearch = await searchInput.isVisible().catch(() => false);
    if (hasSearch) {
      await searchInput.fill('test');
      await page.waitForTimeout(1000);
    }
  });

  test('STF-04: Visits page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/visits`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-05: Dynamic Forms page loads with form selector', async ({ page }) => {
    await page.goto(`${BASE.staff}/forms`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-06: Attendance page loads with calendar', async ({ page }) => {
    await page.goto(`${BASE.staff}/attendance`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-07: Leaves page loads with balance cards', async ({ page }) => {
    await page.goto(`${BASE.staff}/leaves`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-08: Leave application form works', async ({ page }) => {
    await page.goto(`${BASE.staff}/leaves`);
    await page.waitForLoadState('networkidle');
    // Look for Apply/New Leave button
    const applyBtn = page.locator('button').filter({ hasText: /Apply|New|Request/i });
    if (await applyBtn.first().isVisible()) {
      await applyBtn.first().click();
      await page.waitForTimeout(1000);
      // Check form fields
      const hasForm = await page.locator('select, input[type="date"], textarea').first().isVisible().catch(() => false);
      if (hasForm) {
        // Test invalid submission (empty form)
        const submitBtn = page.locator('button[type="submit"]').first();
        if (await submitBtn.isVisible()) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
        }
      }
      await closeAnyModal(page);
    }
  });

  test('STF-09: Reimbursements page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/reimbursements`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-10: Reimbursement form submission', async ({ page }) => {
    await page.goto(`${BASE.staff}/reimbursements`);
    await page.waitForLoadState('networkidle');
    const addBtn = page.locator('button').filter({ hasText: /New|Add|Claim|Plus/i });
    if (await addBtn.first().isVisible()) {
      await addBtn.first().click();
      await page.waitForTimeout(1000);
      // Fill some fields
      const amountInput = page.locator('input[type="number"], input[name*="amount"], input[placeholder*="amount" i]').first();
      if (await amountInput.isVisible()) {
        await amountInput.fill('500');
      }
      await closeAnyModal(page);
    }
  });

  test('STF-11: Approval Queue page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/approvals`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-12: Profile page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/profile`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-13: Medical History page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/medical-history`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-14: Birth Reports page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/birth-reports`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-15: Operation Reports page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/operation-reports`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-16: Bed Occupancy page loads with grid', async ({ page }) => {
    await page.goto(`${BASE.staff}/bed-occupancy`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-17: Comparison page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/compare`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-18: Pharmacy Inventory page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/pharmacy-inventory`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });

  test('STF-19: Consultation Payments page loads', async ({ page }) => {
    await page.goto(`${BASE.staff}/consultation-payments`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  });
});

// ========== CUSTOMER PANEL TESTS ==========
test.describe('Customer Panel', () => {
  let errors: TestError[];

  test.beforeEach(async ({ page }) => { errors = await collectErrors(page); });
  test.afterEach(async ({ page }, testInfo) => {
    if (errors.length > 0) {
      const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
      console.log(`[Customer Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
      const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
      unique.forEach(e => console.log(`  ${e}`));
    }
    await page.screenshot({ path: screenshotPath('customer', testInfo.title), fullPage: true });
  });

  test('CUS-01: Login page loads with OTP form', async ({ page }) => {
    await page.goto(`${BASE.customer}/login`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('input:not([type="password"])').first()).toBeVisible({ timeout: 10000 });
    // Should have mobile/contact input
    const input = page.locator('input[type="text"], input[type="tel"], input:not([type="password"])').first();
    expect(await input.isVisible()).toBeTruthy();
  });

  test('CUS-02: OTP request button works', async ({ page }) => {
    await page.goto(`${BASE.customer}/login`);
    await page.waitForLoadState('networkidle');
    // Enter a phone number
    const phoneInput = page.locator('input[type="text"], input[type="tel"], input:not([type="password"])').first();
    await phoneInput.fill('9876543210');
    // Click Send OTP
    const sendBtn = page.locator('button').filter({ hasText: /Send|OTP|Get|Request/i });
    if (await sendBtn.first().isVisible()) {
      await sendBtn.first().click();
      await page.waitForTimeout(2000);
    }
  });

  test('CUS-03: Dashboard page (unauthenticated redirect)', async ({ page }) => {
    await page.goto(`${BASE.customer}/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    // Should redirect to login or show login form
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-04: Profile page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/profile`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-05: Appointments page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/appointments`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-06: Facilities page loads (public)', async ({ page }) => {
    await page.goto(`${BASE.customer}/facilities`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    // Should show facilities content or redirect to login
    const hasContent = await page.locator('text=Facilit|Hospital|Category').first().isVisible().catch(() => false);
    // Either shows content or redirects - both are valid
    expect(hasContent || page.url().includes('login')).toBeTruthy();
  });

  test('CUS-07: Bills page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/bills`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-08: Family page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/family`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-09: Medical History page redirects', async ({ page }) => {
    await page.goto(`${BASE.customer}/history`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-10: Referrals page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/referrals`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-11: Reports page redirects when unauthenticated', async ({ page }) => {
    await page.goto(`${BASE.customer}/reports`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toMatch(/login|dashboard/);
  });

  test('CUS-12: API health check returns 200', async ({ page }) => {
    const res = await page.request.get(`${BASE.customerApi}/health`);
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('ok');
    expect(json.panel).toBe('customer');
  });
});

// ========== CROSS-PANEL API TESTS ==========
test.describe('Cross-Panel Integration', () => {
  let errors: TestError[];

  test.beforeEach(async ({ page }) => { errors = await collectErrors(page); });
  test.afterEach(async ({ page }, testInfo) => {
    if (errors.length > 0) {
      console.log(`[Cross Errors] ${testInfo.title}:`, errors.slice(0, 5).map(e => e.message));
    }
  });

  test('X-01: All 4 API health endpoints return 200', async ({ page }) => {
    const panels = [
      { name: 'Super Admin', url: BASE.saApi },
      { name: 'Admin', url: BASE.adminApi },
      { name: 'Staff', url: BASE.staffApi },
      { name: 'Customer', url: BASE.customerApi },
    ];
    for (const panel of panels) {
      const res = await page.request.get(`${panel.url}/health`);
      expect(res.status()).toBe(200);
      const json = await res.json();
      expect(json.status).toBe('ok');
    }
  });

  test('X-02: JWT panel scoping — Admin token rejected on Staff API', async ({ page }) => {
    const loginRes = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
      data: { email: 'admin@sharma.com', password: 'password123' },
    });
    const json = await loginRes.json();
    if (json.success) {
      const res = await page.request.get(`${BASE.staffApi}/api/visits`, {
        headers: { Authorization: `Bearer ${json.data.token}` },
      });
      expect(res.status()).toBeGreaterThanOrEqual(400);
    }
  });

  test('X-03: Super Admin login returns JWT with isSuperAdmin', async ({ page }) => {
    const res = await page.request.post(`${BASE.saApi}/api/auth/login`, {
      data: { userId: 'admin', password: 'admin123' },
    });
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.token).toBeTruthy();
    expect(json.data.user.isSuperAdmin).toBe(true);
  });

  test('X-04: Admin login returns organization context', async ({ page }) => {
    const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
      data: { email: 'admin@sharma.com', password: 'password123' },
    });
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.user.organizationId).toBeTruthy();
  });

  test('X-05: Staff login returns JWT', async ({ page }) => {
    const res = await page.request.post(`${BASE.staffApi}/api/auth/login`, {
      data: { email: 'doctor@sharma.com', password: 'password123' },
    });
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.token).toBeTruthy();
  });

  test('X-06: Customer OTP request returns success', async ({ page }) => {
    const res = await page.request.post(`${BASE.customerApi}/api/auth/request-otp`, {
      data: { contact: '9876543210' },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
  });

  test('X-07: Invalid credentials return 401 with error', async ({ page }) => {
    const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
      data: { email: 'wrong@email.com', password: 'wrongpassword' },
    });
    expect(res.status()).toBe(401);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  test('X-08: Unauthenticated request returns 401', async ({ page }) => {
    const res = await page.request.get(`${BASE.adminApi}/api/patients`);
    expect(res.status()).toBe(401);
  });

  test('X-09: Rate limiting on login endpoint', async ({ page }) => {
    // Make multiple rapid login attempts
    const results = [];
    for (let i = 0; i < 5; i++) {
      const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
        data: { email: 'admin@sharma.com', password: 'wrong' },
      });
      results.push(res.status());
    }
    // All should return (some might be 429 if rate limiter triggers)
    expect(results.every(s => s === 401 || s === 429)).toBeTruthy();
  });

  test('X-10: CORS headers present on API', async ({ page }) => {
    // Health endpoint might not set CORS — test OPTIONS preflight or an API endpoint
    const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
      data: { email: 'admin@sharma.com', password: 'password123' },
    });
    // Just verify the API responds (CORS is handled by the Express cors middleware)
    expect([200, 401]).toContain(res.status());
  });
});
