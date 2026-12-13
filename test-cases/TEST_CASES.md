# SB (SchoolBridge) — 5 Simple Complete Website Test Cases

Before running these test cases, make sure both servers are running:
- **Backend:** `npm --prefix backend start` (`http://localhost:5000/health` returns `"healthy": true`)
- **Frontend:** `npm --prefix frontend run dev` (`http://localhost:5173/`)

Demo password for all accounts: `Demo@Password123`

---

## Test Case 1: Bilingual UI (English / Tamil) & Role-Based Access Control
**Goal:** Verify language switching works and unauthorised roles cannot open Admin pages.
1. Open `http://localhost:5173/`.
2. Click **தமிழ்** in the top-right header → verify the page text switches to Tamil (`அரசுப் பள்ளிகளைக் கல்லூரி நிபுணத்துவத்துடன் இணைத்தல்`). Click **English** to switch back.
3. Go to `/login`, click **School (Demo 1)** (`school1@schoolbridge.demo`), and click **Sign In**.
4. Verify you are redirected to `/school/dashboard`.
5. Manually type `http://localhost:5173/admin/dashboard` in the browser address bar.
   - **Expected Result:** You are blocked and redirected back to `/school/dashboard`.

---

## Test Case 2: School-Initiated Programme Request & College Proposal
**Goal:** Verify a school can publish a requirement and a college can discover it and submit a proposal.
1. Logged in as **School (Demo 1)**, open **School Requests** → click **Publish Programme Request**.
2. Enter title `"AI Awareness Test Session"`, select category `AI & Digital Literacy`, fill in description, and click **Submit**.
   - **Expected Result:** The new request appears in the list with status `Open`.
3. Click **Sign Out**, then log in as **College (Demo 1)** (`college1@schoolbridge.demo`).
4. Open **School Requests**, find `"AI Awareness Test Session"`, and click **Submit Proposal**.
5. Fill in the outline and click **Submit Proposal**.
   - **Expected Result:** You are taken to the **Negotiation & Permission Workspace** for that proposal.

---

## Test Case 3: Negotiation Workspace & Government Permission Gate
**Goal:** Verify date negotiation, mutual confirmation, and that scheduling is blocked until permission is resolved.
1. As **College (Demo 1)** in the workspace, click **Confirm Current Terms**.
2. Sign out and log in as **School (Demo 1)** → open **Proposals** → click **Open Workspace**.
3. Send a **Counterproposal** (change date or capacity) and click **Confirm Current Terms**.
   - **Expected Result:** Notice **Confirm & Schedule Session** is still disabled because **Government Permission Tracking** is `Pending Submission`.
4. Under **Government Permission Tracking**, set status to **Approved** (or **Not Required**), enter a reference number like `DEO-CBE-2026-101`, and click **Update Permission Record**.
5. Have **College (Demo 1)** click **Confirm Current Terms** as well so both parties are confirmed (`Mutually Confirmed`).
6. Click **Confirm & Schedule Session**.
   - **Expected Result:** A new confirmed session is created and opens in `Sessions & Schedule`.

---

## Test Case 4: Programme Execution (Volunteers, Attendance, Completion & Feedback)
**Goal:** Verify end-to-end session execution and completion tracking.
1. Open the confirmed session from **Sessions & Schedule** → **Manage Session & Execution**.
2. Under **Volunteer Assignment**, enter `"Divya K., Arjun M."` and click **Save Volunteers**.
3. Under **Programme Attendance**, enter `55` students and `5` volunteers and click **Record Attendance**.
4. Log in as **College (Demo 1)**, open the same session, fill in **Completion Report**, and click **Submit Completion Report**.
5. Log in as **School (Demo 1)**, open the session, click **Confirm Programme Completion**, then submit a **5/5 Feedback** rating.
   - **Expected Result:** Session status becomes `Completed`, `School Confirmed: Yes`, and feedback is displayed.

---

## Test Case 5: College-Initiated Offering, Government Oversight & Admin Verification
**Goal:** Verify colleges can initiate programmes, and Government Oversight & Admin dashboards show live database data.
1. Log in as **College (Demo 1)** → open **College Offerings** → click **Publish Programme Offering** and submit `"Python Basics Workshop"`.
2. Log in as **School (Demo 1)** → open **College Offerings** → click **Express Interest** on `"Python Basics Workshop"` and submit.
   - **Expected Result:** A new negotiation workspace is created from the college offering.
3. Log in as **Gov Oversight (Demo)** (`oversight@schoolbridge.demo`) → open **District Oversight**.
   - **Expected Result:** Real counts (schools, colleges, requests, completed programmes), the category bar chart, permission records, and audit logs load from MongoDB.
4. Log in as **Platform Admin (Demo)** (`admin@schoolbridge.demo`) → open **Administration** → click **Verify** on any `Pending` school.
   - **Expected Result:** The school status updates to `Verified`.
