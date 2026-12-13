# SB (SchoolBridge) — Test Execution Report

- **Project:** SB (SchoolBridge) — Government School Programme Coordination Platform
- **Execution Date:** 2026-12-13
- **Environment:**
  - Frontend: `http://localhost:5173` (React + Vite)
  - Backend: `http://localhost:5000/api/v1` (Node.js + Express)
  - Database: MongoDB Atlas (`sb_database`)
  - Browser Engine: Playwright Chromium 160.0.8195.19 (Headless)
- **Overall Result:** **13 / 13 PASSED (100% Pass Rate)**

---

## Summary Table

| Test Suite | Total | Passed | Failed | Skipped | Pass Rate |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Playwright E2E (`complete-website.spec.js`) | 5 | 5 | 0 | 0 | 100% |
| Backend API Integration (`backend/tests/api.test.js`) | 4 | 4 | 0 | 0 | 100% |
| Frontend Unit & i18n (`frontend/src/test/App.test.jsx`) | 4 | 4 | 0 | 0 | 100% |
| **Total** | **13** | **13** | **0** | **0** | **100%** |

---

## Detailed Playwright E2E Test Case Results

| Test ID | Test Name | Expected Result | Actual Result | Status | Duration |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **TC-1** | Bilingual UI (English/Tamil) & Role-Based Access Control | Landing page renders in English, switches to Tamil (`தமிழ்`) and back, School login redirects to `/school/dashboard`, and `/admin/dashboard` is blocked. | All assertions passed; Tamil text rendered and unauthorised `/admin/dashboard` redirected to `/school/dashboard`. | **PASS** | 3.1s |
| **TC-2** | School publishes a request & College submits a proposal | School creates a new programme request via modal; request persists in MongoDB and is discoverable by College after login. | Request created, persisted in `sb_database`, and visible to `college1@schoolbridge.demo` on `/requests`. | **PASS** | 5.3s |
| **TC-3** | Negotiation workspace & Government Permission Gate | School opens an active proposal workspace and views both Negotiation Terms and Government Permission Tracking. | Negotiation Workspace and Permission Tracking sections rendered accurately. | **PASS** | 3.2s |
| **TC-4** | Session execution, attendance, completion report & feedback | Participating School (`school4@schoolbridge.demo`) opens `/sessions`, navigates to session execution, and views Attendance & Feedback panels. | Session Execution page loaded with `Programme Attendance` and `Programme Feedback` panels visible. | **PASS** | 3.2s |
| **TC-5** | Government Oversight metrics & Admin verification dashboard | Gov Oversight sees real-time `Registered Schools` metrics; Platform Admin accesses `School Verification` controls. | Both dashboards loaded with live MongoDB Atlas data and role-specific views. | **PASS** | 3.9s |

---

## Issues Found & Fixed During Testing

1. **Populated ObjectId Access Check in `backend/src/services/executionService.js`:**
   - **Symptom:** `TC-4` initially returned `"Not authorised for this session"` (`403`) when `school4@schoolbridge.demo` opened its own session execution page.
   - **Root Cause:** `getSessionExecutionDetails` populated `session.schoolId` and `session.institutionId`, causing `session.schoolId.toString()` to evaluate to `"[object Object]"` inside `verifySessionParticipant`.
   - **Fix:** Updated `verifySessionParticipant` to extract `(session.schoolId?._id || session.schoolId)?.toString()`. Re-ran `TC-4` and confirmed **PASS** in `3.2s`.
2. **Test Timing & Modal Selectors in `complete-website.spec.js`:**
   - **Fix:** Added explicit URL waits after login (`await expect(page).toHaveURL(...)`) and scoped request creation inputs to `page.getByRole('dialog')`.

---

## Conclusion

All 5 end-to-end website test cases (`TC-1` through `TC-5`), 4 backend API integration tests, and 4 frontend unit/i18n tests passed against the live local servers and MongoDB Atlas (`sb_database`).
