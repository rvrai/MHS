# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: qa-full-suite.spec.ts >> Admin Panel >> ADM-40: Sidebar navigation links are clickable
- Location: tests\qa-full-suite.spec.ts:533:7

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]: MHS Admin
      - button [ref=e7] [cursor=pointer]:
        - img [ref=e8]
    - navigation [ref=e10]:
      - button "Dashboard" [ref=e11] [cursor=pointer]:
        - img [ref=e12]
        - generic [ref=e17]: Dashboard
      - button "Patients" [ref=e18] [cursor=pointer]:
        - img [ref=e19]
        - generic [ref=e24]: Patients
      - button "Appointments" [ref=e25] [cursor=pointer]:
        - img [ref=e26]
        - generic [ref=e28]: Appointments
      - button "Clinical" [ref=e29] [cursor=pointer]:
        - img [ref=e30]
        - generic [ref=e34]: Clinical
      - button "Dynamic Forms" [ref=e35] [cursor=pointer]:
        - img [ref=e36]
        - generic [ref=e39]: Dynamic Forms
      - button "Branches" [ref=e40] [cursor=pointer]:
        - img [ref=e41]
        - generic [ref=e45]: Branches
      - button "RBAC" [ref=e46] [cursor=pointer]:
        - img [ref=e47]
        - generic [ref=e49]: RBAC
      - button "Attendance" [ref=e50] [cursor=pointer]:
        - img [ref=e51]
        - generic [ref=e54]: Attendance
      - button "Payroll" [ref=e55] [cursor=pointer]:
        - img [ref=e56]
        - generic [ref=e58]: Payroll
      - button "Pharmacy" [ref=e59] [cursor=pointer]:
        - img [ref=e60]
        - generic [ref=e63]: Pharmacy
      - button "Laboratory" [ref=e64] [cursor=pointer]:
        - img [ref=e65]
        - generic [ref=e67]: Laboratory
      - button "Radiology" [ref=e68] [cursor=pointer]:
        - img [ref=e69]
        - generic [ref=e74]: Radiology
      - button "Admissions" [ref=e75] [cursor=pointer]:
        - img [ref=e76]
        - generic [ref=e79]: Admissions
      - button "Birth Reports" [ref=e80] [cursor=pointer]:
        - img [ref=e81]
        - generic [ref=e84]: Birth Reports
      - button "Operations" [ref=e85] [cursor=pointer]:
        - img [ref=e86]
        - generic [ref=e88]: Operations
      - button "Payments" [ref=e89] [cursor=pointer]:
        - img [ref=e90]
        - generic [ref=e92]: Payments
      - button "Vaccination" [ref=e93] [cursor=pointer]:
        - img [ref=e94]
        - generic [ref=e101]: Vaccination
      - button "Billing" [ref=e102] [cursor=pointer]:
        - img [ref=e103]
        - generic [ref=e106]: Billing
      - button "Facilities" [ref=e107] [cursor=pointer]:
        - img [ref=e108]
        - generic [ref=e111]: Facilities
      - button "Expenses" [ref=e112] [cursor=pointer]:
        - img [ref=e113]
        - generic [ref=e115]: Expenses
      - button "Inventory" [ref=e116] [cursor=pointer]:
        - img [ref=e117]
        - generic [ref=e121]: Inventory
      - button "Ward Supply" [ref=e122] [cursor=pointer]:
        - img [ref=e123]
        - generic [ref=e126]: Ward Supply
      - button "Suppliers" [ref=e127] [cursor=pointer]:
        - img [ref=e128]
        - generic [ref=e133]: Suppliers
      - button "HR" [ref=e134] [cursor=pointer]:
        - img [ref=e135]
        - generic [ref=e139]: HR
      - button "Reports" [ref=e140] [cursor=pointer]:
        - img [ref=e141]
        - generic [ref=e143]: Reports
      - button "Settings" [ref=e144] [cursor=pointer]:
        - img [ref=e145]
        - generic [ref=e148]: Settings
    - button "Logout" [ref=e150] [cursor=pointer]:
      - img [ref=e151]
      - generic [ref=e154]: Logout
  - generic [ref=e155]:
    - banner [ref=e156]:
      - generic [ref=e158]: Welcome back
      - button [ref=e160] [cursor=pointer]:
        - img [ref=e161]
    - main [ref=e165]:
      - generic [ref=e166]:
        - generic [ref=e167]:
          - heading "Dashboard" [level=1] [ref=e168]
          - paragraph [ref=e169]: Overview of your hospital operations
        - generic [ref=e170]:
          - generic [ref=e171]:
            - img [ref=e174]
            - generic [ref=e179]:
              - paragraph [ref=e180]: Total Patients
              - paragraph [ref=e181]: "0"
          - generic [ref=e182]:
            - img [ref=e185]
            - generic [ref=e187]:
              - paragraph [ref=e188]: Today's Appointments
              - paragraph [ref=e189]: "0"
          - generic [ref=e190]:
            - img [ref=e193]
            - generic [ref=e195]:
              - paragraph [ref=e196]: Pending Lab Tests
              - paragraph [ref=e197]: "0"
          - generic [ref=e198]:
            - img [ref=e201]
            - generic [ref=e204]:
              - paragraph [ref=e205]: Revenue Today
              - paragraph [ref=e206]: ₹0
          - generic [ref=e207]:
            - img [ref=e210]
            - generic [ref=e213]:
              - paragraph [ref=e214]: Bed Occupancy
              - paragraph [ref=e215]: 0/0
          - generic [ref=e216]:
            - img [ref=e219]
            - generic [ref=e223]:
              - paragraph [ref=e224]: Low Stock Items
              - paragraph [ref=e225]: "0"
        - generic [ref=e226]:
          - generic [ref=e227]:
            - generic [ref=e228]:
              - heading "Revenue Trend" [level=2] [ref=e229]:
                - img [ref=e230]
                - text: Revenue Trend
              - generic [ref=e233]:
                - button "7d" [ref=e234] [cursor=pointer]
                - button "30d" [ref=e235] [cursor=pointer]
                - button "90d" [ref=e236] [cursor=pointer]
            - paragraph [ref=e238]: No data available
          - generic [ref=e239]:
            - heading "Appointment Trends" [level=2] [ref=e241]:
              - img [ref=e242]
              - text: Appointment Trends
            - paragraph [ref=e245]: No data available
        - generic [ref=e246]:
          - generic [ref=e247]:
            - heading "Top Doctors" [level=2] [ref=e248]:
              - img [ref=e249]
              - text: Top Doctors
            - paragraph [ref=e253]: No data available
          - generic [ref=e254]:
            - heading "Referral Sources" [level=2] [ref=e255]:
              - img [ref=e256]
              - text: Referral Sources
            - paragraph [ref=e259]: No data available
        - generic [ref=e260]:
          - heading "Quick Actions" [level=2] [ref=e261]
          - generic [ref=e262]:
            - button "Register Patient" [ref=e263] [cursor=pointer]
            - button "New Appointment" [ref=e264] [cursor=pointer]
            - button "Create Invoice" [ref=e265] [cursor=pointer]
            - button "Admit Patient" [ref=e266] [cursor=pointer]
            - button "Order Lab Test" [ref=e267] [cursor=pointer]
            - button "View Reports" [ref=e268] [cursor=pointer]
```

# Test source

```ts
  450 |     await page.goto(`${BASE.admin}/attendance`);
  451 |     await page.waitForLoadState('networkidle');
  452 |     const markBtn = page.locator('button').filter({ hasText: /Mark/i });
  453 |     if (await markBtn.isVisible()) {
  454 |       await markBtn.click();
  455 |       await page.waitForTimeout(1000);
  456 |       // Check for form fields in modal
  457 |       const hasForm = await page.locator('select, input[name], [class*="modal"] input').first().isVisible().catch(() => false);
  458 |       if (hasForm) {
  459 |         // Test form: select status
  460 |         const statusSelect = page.locator('select').first();
  461 |         if (await statusSelect.isVisible()) {
  462 |           await statusSelect.selectOption('Present');
  463 |           await page.waitForTimeout(300);
  464 |         }
  465 |       }
  466 |       await closeAnyModal(page);
  467 |     }
  468 |   });
  469 | 
  470 |   test('ADM-30: Payroll page loads', async ({ page }) => {
  471 |     await page.goto(`${BASE.admin}/payroll`);
  472 |     await page.waitForLoadState('networkidle');
  473 |     await expect(page.locator('text=Payroll').first()).toBeVisible({ timeout: 10000 });
  474 |   });
  475 | 
  476 |   // --- Admin & Settings ---
  477 |   test('ADM-31: Reports page loads with charts', async ({ page }) => {
  478 |     await page.goto(`${BASE.admin}/reports`);
  479 |     await page.waitForLoadState('networkidle');
  480 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  481 |   });
  482 | 
  483 |   test('ADM-32: RBAC page loads', async ({ page }) => {
  484 |     await page.goto(`${BASE.admin}/rbac`);
  485 |     await page.waitForLoadState('networkidle');
  486 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  487 |   });
  488 | 
  489 |   test('ADM-33: Branches page loads', async ({ page }) => {
  490 |     await page.goto(`${BASE.admin}/branches`);
  491 |     await page.waitForLoadState('networkidle');
  492 |     await expect(page.locator('text=Branch').first()).toBeVisible({ timeout: 10000 });
  493 |   });
  494 | 
  495 |   test('ADM-34: Settings page loads', async ({ page }) => {
  496 |     await page.goto(`${BASE.admin}/settings`);
  497 |     await page.waitForLoadState('networkidle');
  498 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  499 |   });
  500 | 
  501 |   // --- New Feature Pages ---
  502 |   test('ADM-35: Purchase Orders page loads', async ({ page }) => {
  503 |     await page.goto(`${BASE.admin}/purchase-orders`);
  504 |     await page.waitForLoadState('networkidle');
  505 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  506 |   });
  507 | 
  508 |   test('ADM-36: HR Complaints page loads', async ({ page }) => {
  509 |     await page.goto(`${BASE.admin}/hr-complaints`);
  510 |     await page.waitForLoadState('networkidle');
  511 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  512 |   });
  513 | 
  514 |   test('ADM-37: HR Policies page loads', async ({ page }) => {
  515 |     await page.goto(`${BASE.admin}/hr-policies`);
  516 |     await page.waitForLoadState('networkidle');
  517 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  518 |   });
  519 | 
  520 |   test('ADM-38: Data Sharing page loads with matrix', async ({ page }) => {
  521 |     await page.goto(`${BASE.admin}/data-sharing`);
  522 |     await page.waitForLoadState('networkidle');
  523 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  524 |   });
  525 | 
  526 |   test('ADM-39: Dynamic Forms page loads', async ({ page }) => {
  527 |     await page.goto(`${BASE.admin}/dynamic-forms`);
  528 |     await page.waitForLoadState('networkidle');
  529 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  530 |   });
  531 | 
  532 |   // --- Nav Sidebar Check ---
  533 |   test('ADM-40: Sidebar navigation links are clickable', async ({ page }) => {
  534 |     await page.goto(`${BASE.admin}/dashboard`);
  535 |     await page.waitForLoadState('networkidle');
  536 |     // Find sidebar links by looking for any anchor with href starting with /
  537 |     const sidebarLinks = page.locator('a[href^="/"]');
  538 |     const count = await sidebarLinks.count();
  539 |     let clicked = 0;
  540 |     for (let i = 0; i < Math.min(count, 25); i++) {
  541 |       try {
  542 |         const href = await sidebarLinks.nth(i).getAttribute('href');
  543 |         if (href && !href.includes('logout') && !href.includes('login')) {
  544 |           await sidebarLinks.nth(i).click();
  545 |           await page.waitForTimeout(500);
  546 |           clicked++;
  547 |         }
  548 |       } catch { /* skip */ }
  549 |     }
> 550 |     expect(clicked).toBeGreaterThan(0);
      |                     ^ Error: expect(received).toBeGreaterThan(expected)
  551 |   });
  552 | });
  553 | 
  554 | // ========== STAFF PANEL TESTS ==========
  555 | test.describe('Staff Panel', () => {
  556 |   let errors: TestError[];
  557 | 
  558 |   test.beforeEach(async ({ page }) => {
  559 |     errors = await collectErrors(page);
  560 |     await loginViaApi(page, BASE.staffApi, { email: 'doctor@sharma.com', password: 'password123' }, 'staff_token', `${BASE.staff}/dashboard`);
  561 |     await page.waitForTimeout(1500);
  562 |   });
  563 | 
  564 |   test.afterEach(async ({ page }, testInfo) => {
  565 |     if (errors.length > 0) {
  566 |       const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
  567 |       console.log(`[Staff Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
  568 |       const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
  569 |       unique.forEach(e => console.log(`  ${e}`));
  570 |     }
  571 |     await page.screenshot({ path: screenshotPath('staff', testInfo.title), fullPage: true });
  572 |   });
  573 | 
  574 |   test('STF-01: Dashboard loads with check-in/out buttons', async ({ page }) => {
  575 |     await page.goto(`${BASE.staff}/dashboard`);
  576 |     await page.waitForLoadState('networkidle');
  577 |     await expect(page.locator('text=Staff Dashboard').first()).toBeVisible({ timeout: 10000 });
  578 |     // Should have Check In and Check Out buttons
  579 |     const checkInBtn = page.locator('button').filter({ hasText: /Check In/i });
  580 |     const checkOutBtn = page.locator('button').filter({ hasText: /Check Out/i });
  581 |     const hasCheckIn = await checkInBtn.isVisible().catch(() => false);
  582 |     const hasCheckOut = await checkOutBtn.isVisible().catch(() => false);
  583 |     expect(hasCheckIn || hasCheckOut).toBeTruthy();
  584 |   });
  585 | 
  586 |   test('STF-02: Dashboard Check In action works', async ({ page }) => {
  587 |     await page.goto(`${BASE.staff}/dashboard`);
  588 |     await page.waitForLoadState('networkidle');
  589 |     const checkInBtn = page.locator('button').filter({ hasText: /Check In/i });
  590 |     if (await checkInBtn.isVisible()) {
  591 |       await checkInBtn.click();
  592 |       await page.waitForTimeout(2000);
  593 |       // Should show "Checked In" status
  594 |     }
  595 |   });
  596 | 
  597 |   test('STF-03: Patients page loads with search', async ({ page }) => {
  598 |     await page.goto(`${BASE.staff}/patients`);
  599 |     await page.waitForLoadState('networkidle');
  600 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  601 |     // Should have search input
  602 |     const searchInput = page.locator('input[placeholder*="earch"], input[placeholder*="Search"]').first();
  603 |     const hasSearch = await searchInput.isVisible().catch(() => false);
  604 |     if (hasSearch) {
  605 |       await searchInput.fill('test');
  606 |       await page.waitForTimeout(1000);
  607 |     }
  608 |   });
  609 | 
  610 |   test('STF-04: Visits page loads', async ({ page }) => {
  611 |     await page.goto(`${BASE.staff}/visits`);
  612 |     await page.waitForLoadState('networkidle');
  613 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  614 |   });
  615 | 
  616 |   test('STF-05: Dynamic Forms page loads with form selector', async ({ page }) => {
  617 |     await page.goto(`${BASE.staff}/forms`);
  618 |     await page.waitForLoadState('networkidle');
  619 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  620 |   });
  621 | 
  622 |   test('STF-06: Attendance page loads with calendar', async ({ page }) => {
  623 |     await page.goto(`${BASE.staff}/attendance`);
  624 |     await page.waitForLoadState('networkidle');
  625 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  626 |   });
  627 | 
  628 |   test('STF-07: Leaves page loads with balance cards', async ({ page }) => {
  629 |     await page.goto(`${BASE.staff}/leaves`);
  630 |     await page.waitForLoadState('networkidle');
  631 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  632 |   });
  633 | 
  634 |   test('STF-08: Leave application form works', async ({ page }) => {
  635 |     await page.goto(`${BASE.staff}/leaves`);
  636 |     await page.waitForLoadState('networkidle');
  637 |     // Look for Apply/New Leave button
  638 |     const applyBtn = page.locator('button').filter({ hasText: /Apply|New|Request/i });
  639 |     if (await applyBtn.first().isVisible()) {
  640 |       await applyBtn.first().click();
  641 |       await page.waitForTimeout(1000);
  642 |       // Check form fields
  643 |       const hasForm = await page.locator('select, input[type="date"], textarea').first().isVisible().catch(() => false);
  644 |       if (hasForm) {
  645 |         // Test invalid submission (empty form)
  646 |         const submitBtn = page.locator('button[type="submit"]').first();
  647 |         if (await submitBtn.isVisible()) {
  648 |           await submitBtn.click();
  649 |           await page.waitForTimeout(1000);
  650 |         }
```