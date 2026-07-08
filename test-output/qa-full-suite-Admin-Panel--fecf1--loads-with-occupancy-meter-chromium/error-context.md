# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: qa-full-suite.spec.ts >> Admin Panel >> ADM-13: Rooms page loads with occupancy meter
- Location: tests\qa-full-suite.spec.ts:331:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=Room|Bed|Occupancy').first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('text=Room|Bed|Occupancy').first()

```

```yaml
- complementary:
  - text: MHS Admin
  - button:
    - img
  - navigation:
    - button "Dashboard":
      - img
      - text: Dashboard
    - button "Patients":
      - img
      - text: Patients
    - button "Appointments":
      - img
      - text: Appointments
    - button "Clinical":
      - img
      - text: Clinical
    - button "Dynamic Forms":
      - img
      - text: Dynamic Forms
    - button "Branches":
      - img
      - text: Branches
    - button "RBAC":
      - img
      - text: RBAC
    - button "Attendance":
      - img
      - text: Attendance
    - button "Payroll":
      - img
      - text: Payroll
    - button "Pharmacy":
      - img
      - text: Pharmacy
    - button "Laboratory":
      - img
      - text: Laboratory
    - button "Radiology":
      - img
      - text: Radiology
    - button "Admissions":
      - img
      - text: Admissions
    - button "Birth Reports":
      - img
      - text: Birth Reports
    - button "Operations":
      - img
      - text: Operations
    - button "Payments":
      - img
      - text: Payments
    - button "Vaccination":
      - img
      - text: Vaccination
    - button "Billing":
      - img
      - text: Billing
    - button "Facilities":
      - img
      - text: Facilities
    - button "Expenses":
      - img
      - text: Expenses
    - button "Inventory":
      - img
      - text: Inventory
    - button "Ward Supply":
      - img
      - text: Ward Supply
    - button "Suppliers":
      - img
      - text: Suppliers
    - button "HR":
      - img
      - text: HR
    - button "Reports":
      - img
      - text: Reports
    - button "Settings":
      - img
      - text: Settings
  - button "Logout":
    - img
    - text: Logout
- banner:
  - text: Welcome back
  - button:
    - img
- main:
  - heading "Room & Bed Management" [level=1]
  - paragraph: 0 rooms · 0 beds · available · occupied
  - button "Add Room":
    - img
    - text: Add Room
  - text: Bed Occupancy 0% occupied Available Occupied
  - button "List":
    - img
    - text: List
  - button "Grid":
    - img
    - text: Grid
  - img
  - textbox "Search by room number or ward..."
  - text: No rooms found
```

# Test source

```ts
  234 |       await btn90d.click();
  235 |       await page.waitForTimeout(1000);
  236 |     }
  237 |   });
  238 | 
  239 |   test('ADM-03: Quick action buttons navigate', async ({ page }) => {
  240 |     await page.goto(`${BASE.admin}/dashboard`);
  241 |     await page.waitForLoadState('networkidle');
  242 |     const quickActions = page.locator('button').filter({ hasText: /Register Patient|New Appointment|Create Invoice|Admit Patient|Order Lab|View Reports/i });
  243 |     const count = await quickActions.count();
  244 |     expect(count).toBeGreaterThanOrEqual(1);
  245 |     // Click "Register Patient"
  246 |     const regBtn = page.locator('button').filter({ hasText: /Register Patient/i });
  247 |     if (await regBtn.isVisible()) {
  248 |       await regBtn.click();
  249 |       await page.waitForTimeout(1000);
  250 |       expect(page.url()).toContain('patients');
  251 |     }
  252 |   });
  253 | 
  254 |   // --- Clinical Pages ---
  255 |   test('ADM-04: Patients page loads with table', async ({ page }) => {
  256 |     await page.goto(`${BASE.admin}/patients`);
  257 |     await page.waitForLoadState('networkidle');
  258 |     await expect(page.locator('text=Patient').first()).toBeVisible({ timeout: 10000 });
  259 |     // Should have search input
  260 |     await expect(page.locator('input[placeholder*="earch"], input[placeholder*="Search"]').first()).toBeVisible({ timeout: 5000 });
  261 |   });
  262 | 
  263 |   test('ADM-05: Patients Add modal opens and has form fields', async ({ page }) => {
  264 |     await page.goto(`${BASE.admin}/patients`);
  265 |     await page.waitForLoadState('networkidle');
  266 |     const addBtn = page.locator('button').filter({ hasText: /Add|Register|New Patient|Plus/ });
  267 |     if (await addBtn.first().isVisible()) {
  268 |       await addBtn.first().click();
  269 |       await page.waitForTimeout(1000);
  270 |       // Modal should be visible with form fields
  271 |       const modal = page.locator('[class*="fixed"]').filter({ hasText: /first|last|name|patient/i });
  272 |       const modalVisible = await modal.isVisible().catch(() => false);
  273 |       if (modalVisible) {
  274 |         // Test required fields
  275 |         const inputs = page.locator('input:visible');
  276 |         const inputCount = await inputs.count();
  277 |         expect(inputCount).toBeGreaterThanOrEqual(2);
  278 |         await closeAnyModal(page);
  279 |       }
  280 |     }
  281 |   });
  282 | 
  283 |   test('ADM-06: Appointments page loads', async ({ page }) => {
  284 |     await page.goto(`${BASE.admin}/appointments`);
  285 |     await page.waitForLoadState('networkidle');
  286 |     await expect(page.locator('text=Appointment').first()).toBeVisible({ timeout: 10000 });
  287 |   });
  288 | 
  289 |   test('ADM-07: Appointments Create modal has form', async ({ page }) => {
  290 |     await page.goto(`${BASE.admin}/appointments`);
  291 |     await page.waitForLoadState('networkidle');
  292 |     const addBtn = page.locator('button').filter({ hasText: /New|Add|Schedule|Plus/i });
  293 |     if (await addBtn.first().isVisible()) {
  294 |       await addBtn.first().click();
  295 |       await page.waitForTimeout(1000);
  296 |       await closeAnyModal(page);
  297 |     }
  298 |   });
  299 | 
  300 |   test('ADM-08: Clinical page loads', async ({ page }) => {
  301 |     await page.goto(`${BASE.admin}/clinical`);
  302 |     await page.waitForLoadState('networkidle');
  303 |     await expect(page.locator('text=Clinical Notes').first()).toBeVisible({ timeout: 10000 });
  304 |   });
  305 | 
  306 |   test('ADM-09: Pharmacy page loads', async ({ page }) => {
  307 |     await page.goto(`${BASE.admin}/pharmacy`);
  308 |     await page.waitForLoadState('networkidle');
  309 |     await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 10000 });
  310 |   });
  311 | 
  312 |   test('ADM-10: Lab page loads', async ({ page }) => {
  313 |     await page.goto(`${BASE.admin}/lab`);
  314 |     await page.waitForLoadState('networkidle');
  315 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  316 |   });
  317 | 
  318 |   test('ADM-11: Radiology page loads', async ({ page }) => {
  319 |     await page.goto(`${BASE.admin}/radiology`);
  320 |     await page.waitForLoadState('networkidle');
  321 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  322 |   });
  323 | 
  324 |   test('ADM-12: Admissions page loads', async ({ page }) => {
  325 |     await page.goto(`${BASE.admin}/admissions`);
  326 |     await page.waitForLoadState('networkidle');
  327 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  328 |   });
  329 | 
  330 |   // --- Rooms & Infrastructure ---
  331 |   test('ADM-13: Rooms page loads with occupancy meter', async ({ page }) => {
  332 |     await page.goto(`${BASE.admin}/rooms`);
  333 |     await page.waitForLoadState('networkidle');
> 334 |     await expect(page.locator('text=Room|Bed|Occupancy').first()).toBeVisible({ timeout: 10000 });
      |                                                                   ^ Error: expect(locator).toBeVisible() failed
  335 |   });
  336 | 
  337 |   test('ADM-14: Rooms List/Grid toggle works', async ({ page }) => {
  338 |     await page.goto(`${BASE.admin}/rooms`);
  339 |     await page.waitForLoadState('networkidle');
  340 |     // Look for view toggle buttons
  341 |     const gridBtn = page.locator('button').filter({ hasText: /Grid/i });
  342 |     const listBtn = page.locator('button').filter({ hasText: /List/i });
  343 |     if (await gridBtn.isVisible()) {
  344 |       await gridBtn.click();
  345 |       await page.waitForTimeout(500);
  346 |     }
  347 |     if (await listBtn.isVisible()) {
  348 |       await listBtn.click();
  349 |       await page.waitForTimeout(500);
  350 |     }
  351 |   });
  352 | 
  353 |   // --- Operations ---
  354 |   test('ADM-15: Billing page loads', async ({ page }) => {
  355 |     await page.goto(`${BASE.admin}/billing`);
  356 |     await page.waitForLoadState('networkidle');
  357 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  358 |   });
  359 | 
  360 |   test('ADM-16: Facilities page loads', async ({ page }) => {
  361 |     await page.goto(`${BASE.admin}/facilities`);
  362 |     await page.waitForLoadState('networkidle');
  363 |     await expect(page.locator('text=Facilit').first()).toBeVisible({ timeout: 10000 });
  364 |   });
  365 | 
  366 |   test('ADM-17: Facilities Add modal opens', async ({ page }) => {
  367 |     await page.goto(`${BASE.admin}/facilities`);
  368 |     await page.waitForLoadState('networkidle');
  369 |     const addBtn = page.locator('button').filter({ hasText: /Add|New|Plus/i });
  370 |     if (await addBtn.first().isVisible()) {
  371 |       await addBtn.first().click();
  372 |       await page.waitForTimeout(1000);
  373 |       await closeAnyModal(page);
  374 |     }
  375 |   });
  376 | 
  377 |   test('ADM-18: Hospital Expenses page loads', async ({ page }) => {
  378 |     await page.goto(`${BASE.admin}/expenses`);
  379 |     await page.waitForLoadState('networkidle');
  380 |     await expect(page.locator('text=Expense').first()).toBeVisible({ timeout: 10000 });
  381 |   });
  382 | 
  383 |   test('ADM-19: Ward Supply page loads', async ({ page }) => {
  384 |     await page.goto(`${BASE.admin}/ward-supply`);
  385 |     await page.waitForLoadState('networkidle');
  386 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  387 |   });
  388 | 
  389 |   test('ADM-20: Inventory page loads', async ({ page }) => {
  390 |     await page.goto(`${BASE.admin}/inventory`);
  391 |     await page.waitForLoadState('networkidle');
  392 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  393 |   });
  394 | 
  395 |   test('ADM-21: Suppliers page loads', async ({ page }) => {
  396 |     await page.goto(`${BASE.admin}/suppliers`);
  397 |     await page.waitForLoadState('networkidle');
  398 |     await expect(page.locator('text=Supplier').first()).toBeVisible({ timeout: 10000 });
  399 |   });
  400 | 
  401 |   // --- Clinical Documentation ---
  402 |   test('ADM-22: Birth Reports page loads', async ({ page }) => {
  403 |     await page.goto(`${BASE.admin}/birth-reports`);
  404 |     await page.waitForLoadState('networkidle');
  405 |     await expect(page.locator('text=Birth').first()).toBeVisible({ timeout: 10000 });
  406 |   });
  407 | 
  408 |   test('ADM-23: Operation Reports page loads', async ({ page }) => {
  409 |     await page.goto(`${BASE.admin}/operation-reports`);
  410 |     await page.waitForLoadState('networkidle');
  411 |     await expect(page.locator('text=Operation').first()).toBeVisible({ timeout: 10000 });
  412 |   });
  413 | 
  414 |   test('ADM-24: Consultation Payments page loads', async ({ page }) => {
  415 |     await page.goto(`${BASE.admin}/consultation-payments`);
  416 |     await page.waitForLoadState('networkidle');
  417 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  418 |   });
  419 | 
  420 |   test('ADM-25: Vaccination page loads', async ({ page }) => {
  421 |     await page.goto(`${BASE.admin}/vaccination`);
  422 |     await page.waitForLoadState('networkidle');
  423 |     await expect(page.locator('text=Vaccin').first()).toBeVisible({ timeout: 10000 });
  424 |   });
  425 | 
  426 |   // --- HR ---
  427 |   test('ADM-26: HR page loads', async ({ page }) => {
  428 |     await page.goto(`${BASE.admin}/hr`);
  429 |     await page.waitForLoadState('networkidle');
  430 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  431 |   });
  432 | 
  433 |   test('ADM-27: Leaves page loads', async ({ page }) => {
  434 |     await page.goto(`${BASE.admin}/leaves`);
```