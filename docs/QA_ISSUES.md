# QA Issues Log — MHS Medical Hospital System

> **Date:** 2026-06-04
> **Browser:** Brave (Chromium-based) | **Environment:** localhost:5173 (Super Admin Panel), API: 3001-3004

---

## 🔴 Active Issues — Super Admin Panel (Batch #6)

---

## Issue #28: 🐛 HIGH — Organisation Add & Edit: Local File Upload (Logo, Favicon) Refined Fix

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin — Add & Edit Organisation |
| **Affected Feature** | Organisation Form — Branding (Logo & Favicon Upload) |
| **Status** | 🐛 To be Fixed |
| **Assigned To** | Ananya (SD-05) |
| **QA Verifier** | Priya (QA-01) |

### Description

The Organisation Add/Edit forms need a refined file upload implementation for Logo and Favicon. The previous iteration had issues with the local file path leaking into the URL input field. This fix establishes a clean separation between URL-based and local-file-based upload methods.

### Technical Fix Specification

**Two Distinct Input Mechanisms:**

**1. URL Input Field** — For URL-based uploads:
- An `<input type="url">` field where the user can paste an image URL
- On submit, the URL is used directly to reference the image
- This pathway works currently and must remain unchanged

**2. Choose File Button** — For local file uploads:
- A `<input type="file">` button (accepts image types)
- When a file is selected, the file information is stored in a **hidden input field** — NOT displayed in the URL input field
- The URL input field must NOT be populated with the local file path
- Only a **file preview thumbnail** with the filename is shown to the user (next to the Choose File button)
- The local file path is never shown in any visible input field

**Upload Flow:**
1. User clicks "Choose File" and selects a local image
2. File preview thumbnail appears next to the button with the filename displayed
3. File reference is stored in a hidden field
4. On form submission:
   - If a local file was selected → use `multipart/form-data` to upload to the server endpoint
   - Server saves the file to the designated source folder following the project's existing file structure
   - Server returns a publicly accessible URL/link to the uploaded file
   - This returned URL is stored as the organisation's Logo/Favicon value
5. If a URL was pasted instead (no local file selected), submit the URL directly as before

**Key Rules:**
- ❌ Do NOT populate the URL input field with a local file path (e.g., `C:\Users\...\logo.png`)
- ❌ Do NOT display the local file path in any visible input
- ✅ Store the File object reference in a hidden field
- ✅ Show only the file preview thumbnail and filename adjacent to the Choose File button
- ✅ Upload via multipart/form-data, not as a URL string
- ✅ URL input pathway remains untouched and fully functional

### Steps to Reproduce
1. Log in as Super Admin
2. Go to Add Organisation or Edit Organisation
3. Click "Choose File" for Logo or Favicon
4. Select a local image file
5. Observe: URL input field should remain empty/unaffected
6. Observe: A preview thumbnail + filename should appear next to the Choose File button
7. Submit the form — the file should upload via multipart and return a valid URL

---

## 📋 Issue Summary — Batch #6

| # | Issue | Severity | Assigned Dev | QA Verifier | Status |
|---|-------|----------|--------------|-------------|--------|
| 28 | Local File Upload (Logo, Favicon) Refined — Hidden Field + Preview | 🔴 HIGH | Ananya (SD-05) | Priya (QA-01) | 🔧 In Progress |

---

## ✅ Previously Resolved — Batches #1 through #5

All issues from Batches #1 through #5 have been resolved and moved to `RecentFix.md`.

| Batch | Issues | Status |
|-------|--------|--------|
| #1 | #1–#6 (Audit Log, Redirect, Feature Toggles, Templates, Favicon, Chart) | ✅ RecentFix.md |
| #2 | #7–#12 (Recent Activity, Revenue Trend, Direct Login, Password, File Upload) | ✅ RecentFix.md |
| #3 | #13–#19 (Label Spacing, Activity, Revenue, Login, Password Eye, File Upload) | ✅ RecentFix.md |
| #4 | #20–#24 (Direct Login Blank, Eye Toggle, Label:Icon, File Validation) | ✅ RecentFix.md |
| #5 | #25–#27 (Direct Login JWT, File Upload Multipart) | ✅ RecentFix.md |

---

> **1 active issue | Super Admin Panel — Batch #6**