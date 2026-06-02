# QA Issues Log — MHS Medical Hospital System

> **Date:** 2026-06-02
> **Browser:** Brave (Chromium-based) | **Environment:** localhost:5173 (Super Admin Panel), API: 3001-3004

---

## 🔴 Active Issues — Super Admin Panel (Batch #4)

---

## Issue #20: 🐛 HIGH — Direct Login From Organisation List and Organisation Details for Admin Opens Blank Page

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin → Admin Panel |
| **Affected Feature** | Organisation Management — Direct Admin Login |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Rohan (SD-02) |
| **QA Verifier** | Arun (QA-02) |

### Description

When Super Admin clicks the direct login button for an Admin user from either:
1. The **Organisation List** page (action button per org)
2. The **Organisation Details** page (Direct Login button)

The browser opens the Admin Panel but renders a **completely blank white page**. The JWT token may be generated but the redirect route or token handling on the Admin Panel side is broken, resulting in no content being rendered.

### Steps to Reproduce
1. Log in as Super Admin
2. Navigate to Organisation List OR open an Organisation's Details
3. Click "Login as Admin" / direct login button
4. Observe: Admin Panel opens at the target port but displays blank white screen

### Suggested Fix

Ensure the direct login flow:
- Generates a valid JWT with correct `aud: "admin"` claim
- Redirects to the **correct route** on the Admin Panel (verify React Router handles the token-bearing URL)
- The Admin Panel correctly extracts the token from the URL and authenticates before rendering

---

## Issue #21: 🐛 HIGH — Direct Login for Staff and Customer From Organisation Details Opens Blank Page

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin → Staff / Customer Panels |
| **Affected Feature** | Organisation Details — Staff & Customer Direct Login |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Rohan (SD-02) |
| **QA Verifier** | Arun (QA-02) |

### Description

From the **Organisation Details** page, clicking the direct login button for Staff or Customer users opens the respective panel but displays a **blank white page**. The impersonation flow generates a token redirect, but the target panel fails to handle it — no dashboard or content loads.

### Steps to Reproduce
1. Log in as Super Admin
2. Open an Organisation Details page
3. Click "Login as Staff" or "Login as Customer"
4. Observe: Target panel opens with blank white screen

### Suggested Fix

- Verify JWT `userType` is correctly set to `staff` or `customer`
- Verify `aud` claim targets the correct panel (`staff` or `customer`)
- Verify redirect URLs match the correct panel routes (e.g., `/staff/dashboard`, `/customer/dashboard`)
- Ensure each panel's auth handler correctly processes the token from the URL on first load

---

## Issue #22: 🐛 MEDIUM — Organisation Details Page Password Eye Toggle Not Working

| Field | Value |
|-------|-------|
| **Severity** | 🟡 MEDIUM |
| **Affected Panel** | Super Admin — Organisation Details |
| **Affected Feature** | Organisation Details View — Password Field Eye Toggle |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Deepika (SD-03) |
| **QA Verifier** | Meera (QA-03) |

### Description

The Organisation Details page has an eye icon toggle next to the password field, but clicking it does **not** toggle the password visibility. The password remains masked regardless of the toggle state. The eye button should show/hide the password text when clicked.

### Steps to Reproduce
1. Log in as Super Admin
2. Navigate to Organisation Details
3. Click the eye icon next to the password field
4. Observe: Password text does not toggle between masked and visible

### Suggested Fix

- Wire the eye button's `onClick` handler to toggle the input's `type` attribute between `"password"` and `"text"`
- Update the eye icon between open-eye (👁️) and eye-slash (🙈) states to reflect current visibility
- Ensure default state is masked (`type="password"`)
- Verify the toggle is keyboard accessible (tab + enter/space)

---

## Issue #23: 🐛 LOW — Add Space Between Label, Colon, and Icon on Organisation Details Page

| Field | Value |
|-------|-------|
| **Severity** | 🟢 LOW |
| **Affected Panel** | Super Admin — Organisation Details |
| **Affected Feature** | Organisation Details View — UI Layout (Label : Icon Spacing) |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Ananya (SD-05) |
| **QA Verifier** | Meera (QA-03) |

### Description

On the Organisation Details page, labels, colons, and associated icons are displayed with no spacing between them, resulting in cramped, unreadable text. Example: `Organisation Name:🏢` instead of `Organisation Name : 🏢`. Proper spacing is needed between:
- The label text and the colon
- The colon and the icon (if present)

### Steps to Reproduce
1. Log in as Super Admin
2. Navigate to any Organisation's Details page
3. Observe label fields — text runs into colons, colons run into icons

### Suggested Fix

- Add `margin-right` or `gap` (4-8px) between label text and colon
- Add `margin-left` or `gap` (4-8px) between colon and any trailing icon
- Apply via CSS class or inline style on the label/colon/icon wrapper elements

---

## Issue #24: 🐛 HIGH — Organisation Add & Edit: File Upload Validation Incorrect (Local Files Rejected)

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin — Add & Edit Organisation |
| **Affected Feature** | Organisation Form — Logo & Favicon Upload |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Ananya (SD-05) |
| **QA Verifier** | Priya (QA-01) |

### Description

On both the **Add Organisation** and **Edit Organisation** forms, when a user selects a local file for Logo or Favicon using the file picker, the form validation incorrectly rejects it with an error: **"expected URL"**. The form is treating the file input as a URL text field instead of a file upload.

**Important:** The URL input functionality works correctly — pasting a URL is accepted and should NOT be changed. Only the local file selection pathway is broken.

### Steps to Reproduce
1. Log in as Super Admin
2. Go to Add Organisation or Edit Organisation
3. In the Branding section, click the file picker for Logo or Favicon
4. Select a local image file (PNG, JPG, etc.)
5. Submit the form
6. Observe: Validation error "expected URL" — form rejects valid file selection

### Suggested Fix

- Update the form validation to **accept both** a URL string and a local `File` object for Logo/Favicon fields
- When a local file is selected, upload it via `multipart/form-data` to a server upload endpoint, receive back a stored URL, and submit that URL
- Ensure the existing URL input pathway remains **untouched** and continues to work as-is
- Show a preview of the selected file (local or URL) before submission

---

## 📋 Issue Summary — Batch #4

| # | Issue | Severity | Assigned Dev | QA Verifier | Status |
|---|-------|----------|--------------|-------------|--------|
| 20 | Direct Login Admin → Blank Page | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| 21 | Direct Login Staff/Customer → Blank Page | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| 22 | Password Eye Toggle Not Working | 🟡 MEDIUM | Deepika (SD-03) | Meera (QA-03) | 🔧 In Progress |
| 23 | Space Between Label : Icon | 🟢 LOW | Ananya (SD-05) | Meera (QA-03) | 🔧 In Progress |
| 24 | File Upload Validation (Local File Rejected) | 🔴 HIGH | Ananya (SD-05) | Priya (QA-01) | 🔧 In Progress |

---

## ✅ Previously Resolved — Batches #1, #2, #3

All issues from Batches #1 through #3 have been resolved and moved to `RecentFix.md`.

| Batch | Issues | Status |
|-------|--------|--------|
| #1 | #1–#6 (Audit Log, Redirect, Feature Toggles, Templates, Favicon, Chart Placeholder) | ✅ RecentFix.md |
| #2 | #7–#12 (Recent Activity, Revenue Trend, Direct Login, Password, File Upload) | ✅ RecentFix.md |
| #3 | #13–#19 (Label Spacing, Activity, Revenue, Login, Password Eye, File Upload) | ✅ RecentFix.md |

---

> **5 active issues | Super Admin Panel — Batch #4**