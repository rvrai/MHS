# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: qa-full-suite.spec.ts >> Customer Panel >> CUS-10: Referrals page redirects when unauthenticated
- Location: tests\qa-full-suite.spec.ts:830:7

# Error details

```
Error: expect(received).toMatch(expected)

Expected pattern: /login|dashboard/
Received string:  "http://localhost:5177/referrals"
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6] [cursor=pointer]: MHS Patient Portal
      - navigation [ref=e7]:
        - button "Dashboard" [ref=e8] [cursor=pointer]:
          - img [ref=e9]
          - generic [ref=e12]: Dashboard
        - button "Profile" [ref=e13] [cursor=pointer]:
          - img [ref=e14]
          - generic [ref=e17]: Profile
        - button "Appointments" [ref=e18] [cursor=pointer]:
          - img [ref=e19]
          - generic [ref=e21]: Appointments
        - button "Reports" [ref=e22] [cursor=pointer]:
          - img [ref=e23]
          - generic [ref=e26]: Reports
        - button "History" [ref=e27] [cursor=pointer]:
          - img [ref=e28]
          - generic [ref=e30]: History
        - button "Family" [ref=e31] [cursor=pointer]:
          - img [ref=e32]
          - generic [ref=e37]: Family
        - button "Facilities" [ref=e38] [cursor=pointer]:
          - img [ref=e39]
          - generic [ref=e43]: Facilities
        - button "Referrals" [ref=e44] [cursor=pointer]:
          - img [ref=e45]
          - generic [ref=e51]: Referrals
    - button "Logout" [ref=e52] [cursor=pointer]:
      - img [ref=e53]
      - generic [ref=e56]: Logout
  - main [ref=e57]:
    - generic [ref=e58]:
      - generic [ref=e59]:
        - heading "Referrals" [level=1] [ref=e60]
        - paragraph [ref=e61]: Share with friends and earn rewards
      - generic [ref=e62]:
        - heading "Generate Referral Link" [level=2] [ref=e63]:
          - img [ref=e64]
          - text: Generate Referral Link
        - generic [ref=e70]:
          - textbox "Friend's name" [ref=e71]
          - textbox "Friend's phone or email (optional)" [ref=e72]
          - button "Generate Referral Code" [disabled] [ref=e73]
      - generic [ref=e74]:
        - heading "Referral History" [level=2] [ref=e75]:
          - img [ref=e76]
          - text: Referral History
        - paragraph [ref=e80]: Loading...
```

# Test source

```ts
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
  811 |     expect(url).toMatch(/login|dashboard/);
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
> 835 |     expect(url).toMatch(/login|dashboard/);
      |                 ^ Error: expect(received).toMatch(expected)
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
  912 | 
  913 |   test('X-05: Staff login returns JWT', async ({ page }) => {
  914 |     const res = await page.request.post(`${BASE.staffApi}/api/auth/login`, {
  915 |       data: { email: 'doctor@sharma.com', password: 'password123' },
  916 |     });
  917 |     const json = await res.json();
  918 |     expect(json.success).toBe(true);
  919 |     expect(json.data.token).toBeTruthy();
  920 |   });
  921 | 
  922 |   test('X-06: Customer OTP request returns success', async ({ page }) => {
  923 |     const res = await page.request.post(`${BASE.customerApi}/api/auth/request-otp`, {
  924 |       data: { contact: '9876543210' },
  925 |     });
  926 |     expect(res.status()).toBe(200);
  927 |     const json = await res.json();
  928 |     expect(json.success).toBe(true);
  929 |   });
  930 | 
  931 |   test('X-07: Invalid credentials return 401 with error', async ({ page }) => {
  932 |     const res = await page.request.post(`${BASE.adminApi}/api/auth/login`, {
  933 |       data: { email: 'wrong@email.com', password: 'wrongpassword' },
  934 |     });
  935 |     expect(res.status()).toBe(401);
```