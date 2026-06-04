# QA Issues Log — MHS Medical Hospital System

> **Date:** 2026-06-04
> **Browser:** Brave (Chromium-based) | **Environment:** localhost:5173 (Super Admin Panel), API: 3001-3004

---

## 🔴 Active Issues — Super Admin Panel (Batch #5)

---

## Issue #25: 🐛 HIGH — Direct Login From Organisation List & Organisation Details for Admin Opens Blank Page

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

The browser opens the Admin Panel but renders a **completely blank white page**. The current flow is not generating or handling the authentication token correctly.

### Technical Fix Specification

Instead of creating a normal session, the direct login flow should:

1. **Generate a JWT token** for the target Organisation's admin/owner user
2. The JWT must include:
   - `sub`: The admin user's ID
   - `orgId`: The organisation's ID
   - `userType`: `"owner"` or `"admin"`
   - `aud`: `"admin"` (targeting the Admin Panel)
   - `impersonatedBy`: `"super-admin"`
   - Reasonable `iat` and `exp` claims
   - A unique `jti` (JWT ID)
3. The token should provide **temporary access** to the Admin Panel for the Super Admin (a given instance/session)
4. Redirect to the Admin Panel with the token in the URL query string
5. The Admin Panel must extract the token on load and authenticate the Super Admin into that organisation's context

### Steps to Reproduce
1. Log in as Super Admin
2. Navigate to Organisation List OR open an Organisation's Details
3. Click "Login as Admin" button
4. Observe: Admin Panel opens at target port but displays blank white screen

---

## Issue #26: 🐛 HIGH — Direct Login From Organisation Details for Staff and Customer Opens Blank Page

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin → Staff Panel / Customer Panel |
| **Affected Feature** | Organisation Details — Staff & Customer Direct Login |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Rohan (SD-02) |
| **QA Verifier** | Arun (QA-02) |

### Description

From the **Organisation Details** page, clicking the direct login button for Staff or Customer users opens the respective panel but displays a **blank white page**. The impersonation flow is not correctly generating or routing the authentication token.

### Technical Fix Specification

Instead of creating a normal session, the direct login flow should:

1. **Generate a JWT token** for the specific Staff or Customer user
2. The JWT must include:
   - `sub`: The staff/customer user's ID
   - `orgId`: The organisation's ID
   - `branchId`: The user's branch ID (if applicable)
   - `userType`: `"staff"` or `"customer"` as appropriate
   - `aud`: `"staff"` or `"customer"` (targeting the correct panel)
   - `impersonatedBy`: `"super-admin"`
   - Reasonable `iat` and `exp` claims
   - A unique `jti` (JWT ID)
3. The token should provide **temporary access** to the Staff or Customer Panel for the Super Admin (a given instance/session)
4. Redirect to the correct panel URL with the token in the query string:
   - Staff: `{staffPanelUrl}/dashboard?token={jwt}`
   - Customer: `{customerPanelUrl}/dashboard?token={jwt}`
5. Each panel must extract the token on load and authenticate the Super Admin into that user's context

### Steps to Reproduce
1. Log in as Super Admin
2. Open an Organisation Details page
3. Click "Login as Staff" or "Login as Customer"
4. Observe: Target panel opens with blank white screen

---

## Issue #27: 🐛 HIGH — Organisation Add & Edit: Local File Upload Not Working (Logo, Favicon)

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin — Add & Edit Organisation |
| **Affected Feature** | Organisation Form — Logo & Favicon Upload (Local File) |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Ananya (SD-05) |
| **QA Verifier** | Priya (QA-01) |

### Description

On both the **Add Organisation** and **Edit Organisation** forms, selecting a local file for Logo or Favicon via the file picker does not work correctly. The current implementation treats the file input as a URL text field, causing validation errors when a local file is selected. The fix needs to separate the URL and file upload concerns clearly.

### Technical Fix Specification

**User Flow:**

There should be **two distinct input mechanisms** for Logo and Favicon:

1. **URL Input Field** — An `<input type="url">` text field where the user can paste a URL to an image. On submit, this URL is used directly. _(This currently works and must remain untouched.)_

2. **Choose File Button** — A `<input type="file">` button that:
   - Opens the native file picker for selecting a local image file
   - After selection, displays the **file name/path next to a preview thumbnail** (NOT inside the URL text field)
   - The file path should appear as informational text beside the preview, not in any editable field

**Upload Implementation:**

- On form submission, if a local file was selected:
  - Use **`multipart/form-data`** to upload the file to a dedicated server endpoint
  - The server should save the file to the designated source folder following the project's existing file structure conventions
  - The server generates and returns a **publicly accessible URL/link** pointing to the uploaded file
  - This returned URL is then stored in the organisation's Logo/Favicon field

- If a URL was pasted (no local file selected), use the URL directly as before (no changes needed to this pathway)

**File Preview:**

- After selecting a local file, show a small thumbnail preview next to the Choose File button
- Display the selected file name under or beside the preview
- If a URL is typed/pasted, show a preview of that URL image as well

### Steps to Reproduce
1. Log in as Super Admin
2. Go to Add Organisation or Edit Organisation
3. In the Branding section, click "Choose File" for Logo or Favicon
4. Select a local image file (PNG, JPG, etc.)
5. Observe: File path does not appear properly, or validation error occurs on submit
6. Submit the form
7. Observe: Form rejects with "expected URL" or similar validation error

