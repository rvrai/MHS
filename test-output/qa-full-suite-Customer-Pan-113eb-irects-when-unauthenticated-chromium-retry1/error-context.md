# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: qa-full-suite.spec.ts >> Customer Panel >> CUS-07: Bills page redirects when unauthenticated
- Location: tests\qa-full-suite.spec.ts:806:7

# Error details

```
Error: expect(received).toMatch(expected)

Expected pattern: /login|dashboard/
Received string:  "http://localhost:5177/bills"
```

# Page snapshot

```yaml
- generic [ref=e4]:
  - heading "My Bills" [level=1] [ref=e5]
  - paragraph [ref=e6]: Track invoices and payments
  - generic [ref=e7]:
    - generic [ref=e8]:
      - img [ref=e9]
      - paragraph [ref=e12]: Pending
      - paragraph [ref=e13]: ₹0
    - generic [ref=e14]:
      - img [ref=e15]
      - paragraph [ref=e18]: Paid
      - paragraph [ref=e19]: ₹0
  - paragraph [ref=e20]: Loading...
```

# Test source

```ts
  711 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  712 |   });
  713 | 
  714 |   test('STF-17: Comparison page loads', async ({ page }) => {
  715 |     await page.goto(`${BASE.staff}/compare`);
  716 |     await page.waitForLoadState('networkidle');
  717 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  718 |   });
  719 | 
  720 |   test('STF-18: Pharmacy Inventory page loads', async ({ page }) => {
  721 |     await page.goto(`${BASE.staff}/pharmacy-inventory`);
  722 |     await page.waitForLoadState('networkidle');
  723 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  724 |   });
  725 | 
  726 |   test('STF-19: Consultation Payments page loads', async ({ page }) => {
  727 |     await page.goto(`${BASE.staff}/consultation-payments`);
  728 |     await page.waitForLoadState('networkidle');
  729 |     await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
  730 |   });
  731 | });
  732 | 
  733 | // ========== CUSTOMER PANEL TESTS ==========
  734 | test.describe('Customer Panel', () => {
  735 |   let errors: TestError[];
  736 | 
  737 |   test.beforeEach(async ({ page }) => { errors = await collectErrors(page); });
  738 |   test.afterEach(async ({ page }, testInfo) => {
  739 |     if (errors.length > 0) {
  740 |       const byType = { console: errors.filter(e => e.type === 'console').length, page: errors.filter(e => e.type === 'page').length, network: errors.filter(e => e.type === 'network').length };
  741 |       console.log(`[Customer Errors] ${testInfo.title}: ${errors.length} total (${byType.console}C ${byType.page}P ${byType.network}N)`);
  742 |       const unique = [...new Set(errors.map(e => e.message))].slice(0, 5);
  743 |       unique.forEach(e => console.log(`  ${e}`));
  744 |     }
  745 |     await page.screenshot({ path: screenshotPath('customer', testInfo.title), fullPage: true });
  746 |   });
  747 | 
  748 |   test('CUS-01: Login page loads with OTP form', async ({ page }) => {
  749 |     await page.goto(`${BASE.customer}/login`);
  750 |     await page.waitForLoadState('networkidle');
  751 |     await expect(page.locator('input:not([type="password"])').first()).toBeVisible({ timeout: 10000 });
  752 |     // Should have mobile/contact input
  753 |     const input = page.locator('input[type="text"], input[type="tel"], input:not([type="password"])').first();
  754 |     expect(await input.isVisible()).toBeTruthy();
  755 |   });
  756 | 
  757 |   test('CUS-02: OTP request button works', async ({ page }) => {
  758 |     await page.goto(`${BASE.customer}/login`);
  759 |     await page.waitForLoadState('networkidle');
  760 |     // Enter a phone number
  761 |     const phoneInput = page.locator('input[type="text"], input[type="tel"], input:not([type="password"])').first();
  762 |     await phoneInput.fill('9876543210');
  763 |     // Click Send OTP
  764 |     const sendBtn = page.locator('button').filter({ hasText: /Send|OTP|Get|Request/i });
  765 |     if (await sendBtn.first().isVisible()) {
  766 |       await sendBtn.first().click();
  767 |       await page.waitForTimeout(2000);
  768 |     }
  769 |   });
  770 | 
  771 |   test('CUS-03: Dashboard page (unauthenticated redirect)', async ({ page }) => {
  772 |     await page.goto(`${BASE.customer}/dashboard`);
  773 |     await page.waitForLoadState('networkidle');
  774 |     await page.waitForTimeout(1000);
  775 |     // Should redirect to login or show login form
  776 |     const url = page.url();
  777 |     expect(url).toMatch(/login|dashboard/);
  778 |   });
  779 | 
  780 |   test('CUS-04: Profile page redirects when unauthenticated', async ({ page }) => {
  781 |     await page.goto(`${BASE.customer}/profile`);
  782 |     await page.waitForLoadState('networkidle');
  783 |     await page.waitForTimeout(1000);
  784 |     const url = page.url();
  785 |     expect(url).toMatch(/login|dashboard/);
  786 |   });
  787 | 
  788 |   test('CUS-05: Appointments page redirects when unauthenticated', async ({ page }) => {
  789 |     await page.goto(`${BASE.customer}/appointments`);
  790 |     await page.waitForLoadState('networkidle');
  791 |     await page.waitForTimeout(1000);
  792 |     const url = page.url();
  793 |     expect(url).toMatch(/login|dashboard/);
  794 |   });
  795 | 
  796 |   test('CUS-06: Facilities page loads (public)', async ({ page }) => {
  797 |     await page.goto(`${BASE.customer}/facilities`);
  798 |     await page.waitForLoadState('networkidle');
  799 |     await page.waitForTimeout(1500);
  800 |     // Should show facilities content or redirect to login
  801 |     const hasContent = await page.locator('text=Facilit|Hospital|Category').first().isVisible().catch(() => false);
  802 |     // Either shows content or redirects - both are valid
  803 |     expect(hasContent || page.url().includes('login')).toBeTruthy();
  804 |   });
  805 | 
  806 |   test('CUS-07: Bills page redirects when unauthenticated', async ({ page }) => {
  807 |     await page.goto(`${BASE.customer}/bills`);
  808 |     await page.waitForLoadState('networkidle');
  809 |     await page.waitForTimeout(1000);
  810 |     const url = page.url();
> 811 |     expect(url).toMatch(/login|dashboard/);
      |                 ^ Error: expect(received).toMatch(expected)
  812 |   });
  813 | 
  814 |   test('CUS-08: Family page redirects when unauthenticated', async ({ page }) => {
  815 |     await page.goto(`${BASE.customer}/family`);
  816 |     await page.waitForLoadState('networkidle');
  817 |     await page.waitForTimeout(1000);
  818 |     const url = page.url();
  819 |     expect(url).toMatch(/login|dashboard/);
  820 |   });
  821 | 
  822 |   test('CUS-09: Medical History page redirects', async ({ page }) => {
  823 |     await page.goto(`${BASE.customer}/history`);
  824 |     await page.waitForLoadState('networkidle');
  825 |     await page.waitForTimeout(1000);
  826 |     const url = page.url();
  827 |     expect(url).toMatch(/login|dashboard/);
  828 |   });
  829 | 
  830 |   test('CUS-10: Referrals page redirects when unauthenticated', async ({ page }) => {
  831 |     await page.goto(`${BASE.customer}/referrals`);
  832 |     await page.waitForLoadState('networkidle');
  833 |     await page.waitForTimeout(1000);
  834 |     const url = page.url();
  835 |     expect(url).toMatch(/login|dashboard/);
  836 |   });
  837 | 
  838 |   test('CUS-11: Reports page redirects when unauthenticated', async ({ page }) => {
  839 |     await page.goto(`${BASE.customer}/reports`);
  840 |     await page.waitForLoadState('networkidle');
  841 |     await page.waitForTimeout(1000);
  842 |     const url = page.url();
  843 |     expect(url).toMatch(/login|dashboard/);
  844 |   });
  845 | 
  846 |   test('CUS-12: API health check returns 200', async ({ page }) => {
  847 |     const res = await page.request.get(`${BASE.customerApi}/health`);
  848 |     expect(res.status()).toBe(200);
  849 |     const json = await res.json();
  850 |     expect(json.status).toBe('ok');
  851 |     expect(json.panel).toBe('customer');
  852 |   });
  853 | });
  854 | 
  855 | // ========== CROSS-PANEL API TESTS ==========
  856 | test.describe('Cross-Panel Integration', () => {
  857 |   let errors: TestError[];
  858 | 
  859 |   test.beforeEach(async ({ page }) => { errors = await collectErrors(page); });
  860 |   test.afterEach(async ({ page }, testInfo) => {
  861 |     if (errors.length > 0) {
  862 |       console.log(`[Cross Errors] ${testInfo.title}:`, errors.slice(0, 5).map(e => e.message));
  863 |     }
  864 |   });
  865 | 
  866 |   test('X-01: All 4 API health endpoints return 200', async ({ page }) => {
  867 |     const panels = [
  868 |       { name: 'Super Admin', url: BASE.saApi },
  869 |       { name: 'Admin', url: BASE.adminApi },
  870 |       { name: 'Staff', url: BASE.staffApi },
  871 |       { name: 'Customer', url: BASE.customerApi },
  872 |     ];
  873 |     for (const panel of panels) {
  874 |       const res = await page.request.get(`${panel.url}/health`);
  875 |       expect(res.status()).toBe(200);
  876 |       const json = await res.json();
  877 |       expect(json.status).toBe('ok');
  878 |     }
  879 |   });
  880 | 
  881 |   test('X-02: JWT panel scoping — Admin token rejected on Staff API', async ({ page }) => {
  882 |     const loginRes = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
  883 |       data: { email: 'admin@sharma.com', password: 'password123' },
  884 |     });
  885 |     const json = await loginRes.json();
  886 |     if (json.success) {
  887 |       const res = await page.request.get(`${BASE.staffApi}/api/visits`, {
  888 |         headers: { Authorization: `Bearer ${json.data.token}` },
  889 |       });
  890 |       expect(res.status()).toBeGreaterThanOrEqual(400);
  891 |     }
  892 |   });
  893 | 
  894 |   test('X-03: Super Admin login returns JWT with isSuperAdmin', async ({ page }) => {
  895 |     const res = await page.request.post(`${BASE.saApi}/api/auth/login`, {
  896 |       data: { userId: 'admin', password: 'admin123' },
  897 |     });
  898 |     const json = await res.json();
  899 |     expect(json.success).toBe(true);
  900 |     expect(json.data.token).toBeTruthy();
  901 |     expect(json.data.user.isSuperAdmin).toBe(true);
  902 |   });
  903 | 
  904 |   test('X-04: Admin login returns organization context', async ({ page }) => {
  905 |     const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
  906 |       data: { email: 'admin@sharma.com', password: 'password123' },
  907 |     });
  908 |     const json = await res.json();
  909 |     expect(json.success).toBe(true);
  910 |     expect(json.data.user.organizationId).toBeTruthy();
  911 |   });
```