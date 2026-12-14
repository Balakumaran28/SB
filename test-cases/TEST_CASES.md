# SB (SchoolBridge) — 27 Simple Test Cases

**App URL:** `http://localhost:5173`  
**Demo Password (all demo accounts):** `Demo@Password123`

---

### Authentication & Access Control

1. **TC-01: Landing Page & Bilingual Switcher (English / Tamil)**
   - **Steps:** Open `/`. Click **தமிழ்** in the header, then click **English**.
   - **Expected:** All headings, buttons, and descriptions switch to Tamil and back to English cleanly.

2. **TC-02: School Management Registration**
   - **Steps:** Open `/register`, select **School Management**, enter name, email, and 8+ char password, and click **Register**.
   - **Expected:** Account is created and user is redirected to `/school/dashboard`.

3. **TC-03: College Management Registration**
   - **Steps:** Open `/register`, select **College Management**, enter details, and click **Register**.
   - **Expected:** Account is created and user is redirected to `/college/dashboard`.

4. **TC-04: Restricted Role Registration Check**
   - **Steps:** Open `/register` and check the **Account Role** dropdown.
   - **Expected:** Only `School Management` and `College Management` are available; `Government Oversight` and `Platform Admin` cannot self-register.

5. **TC-05: Login & Session Persistence**
   - **Steps:** Open `/login`, click **School (Demo 1)**, click **Sign In**, then refresh the browser page.
   - **Expected:** User lands on `/school/dashboard` and stays logged in after refreshing.

6. **TC-06: Invalid Login Credentials**
   - **Steps:** On `/login`, enter `school1@schoolbridge.demo` with a wrong password and click **Sign In**.
   - **Expected:** An error alert (`Invalid email or password`) is shown and login is rejected.

7. **TC-07: Forgot Password Recovery Flow**
   - **Steps:** Open `/forgot-password`, submit `school1@schoolbridge.demo`, then submit the recovery token and a new password.
   - **Expected:** Password reset succeeds and the new password works on `/login`.

8. **TC-08: Role-Based Route Protection**
   - **Steps:** While logged in as **School (Demo 1)**, navigate to `/admin/dashboard` and `/oversight/dashboard`.
   - **Expected:** Access is denied and the user is redirected back to `/school/dashboard`.

---

### School, College & Club Profiles

9. **TC-09: School Profile Creation & Update**
   - **Steps:** Logged in as a school user, open **School Profile**, fill in School Name, Category, Address, District, Facilities, and click **Save Changes**.
   - **Expected:** Success message appears and details persist after page reload.

10. **TC-10: College Profile Creation & Update**
    - **Steps:** Logged in as a college user, open **College Profile**, fill in Institution Name, Faculty Coordinator, Volunteer Capacity, and click **Save Changes**.
    - **Expected:** Success message appears and details persist after page reload.

11. **TC-11: Register a College Student Club**
    - **Steps:** Logged in as **College (Demo 1)**, open **Clubs & Societies**, click **Register Club**, fill in club details, and submit.
    - **Expected:** The new club appears in the college's clubs list.

12. **TC-12: Remove a College Student Club**
    - **Steps:** On **Clubs & Societies**, click the delete (trash) icon on a club.
    - **Expected:** The club is removed from the active list.

---

### Programme Requests & Offerings

13. **TC-13: Publish a School Programme Request**
    - **Steps:** Logged in as **School (Demo 1)**, open **School Requests** → **Publish Programme Request**, enter title, category, description, class, student count, and submit.
    - **Expected:** Request is saved and appears with status `Open`.

14. **TC-14: Search & Filter School Requests**
    - **Steps:** On **School Requests**, type a keyword in the search box and select a Category or Status filter.
    - **Expected:** Only matching programme requests are displayed.

15. **TC-15: Cancel a School Programme Request**
    - **Steps:** Logged in as the owning school, click **Cancel Request** on an open request.
    - **Expected:** The request status updates to `Cancelled`.

16. **TC-16: Publish a College Programme Offering**
    - **Steps:** Logged in as **College (Demo 1)**, open **College Offerings** → **Publish Programme Offering**, fill in details, and submit.
    - **Expected:** The offering appears on the **College Offerings** page.

17. **TC-17: School Expresses Interest in a College Offering**
    - **Steps:** Logged in as **School (Demo 1)**, open **College Offerings**, click **Express Interest** on an offering, pick a date, and click **Send Request**.
    - **Expected:** A new proposal and negotiation workspace are created.

---

### Proposals, Negotiation & Permissions

18. **TC-18: College Submits Proposal for a School Request**
    - **Steps:** Logged in as **College (Demo 1)**, open **School Requests**, click **Submit Proposal** on an open request, fill in outline and date, and submit.
    - **Expected:** Proposal is created and opens in the **Negotiation & Permission Workspace**.

19. **TC-19: Send a Counterproposal in Negotiation Workspace**
    - **Steps:** In a proposal's workspace, change the proposed date or student capacity, add a note, and click **Send Counterproposal**.
    - **Expected:** Current terms update and the new entry appears in **Negotiation History**.

20. **TC-20: Mutual Confirmation of Terms**
    - **Steps:** Have both **School** and **College** click **Confirm Current Terms** in the same negotiation workspace.
    - **Expected:** Both show `Confirmed` and workspace status becomes `Mutually Confirmed`.

21. **TC-21: Permission Gate Blocks Unapproved Scheduling**
    - **Steps:** In a `Mutually Confirmed` workspace where **Government Permission Tracking** is `Pending Submission`, check the **Confirm & Schedule Session** button.
    - **Expected:** The button is disabled with a warning that permission must be `Approved` or `Not Required`.

22. **TC-22: Update Permission Record & Upload Document**
    - **Steps:** Under **Government Permission Tracking**, select `Approved`, enter an External Reference Number, attach a PDF/PNG/JPG file, and click **Update Permission Record**.
    - **Expected:** Permission status updates to `Approved` and **Confirm & Schedule Session** becomes enabled.

---

### Scheduling, Execution, Oversight & Admin

23. **TC-23: Confirm & Schedule Final Programme Session**
    - **Steps:** Once mutually confirmed and permission is `Approved`, click **Confirm & Schedule Session**.
    - **Expected:** A new session is created and visible under **Sessions & Schedule**.

24. **TC-24: Assign Volunteers & Record Attendance**
    - **Steps:** Open a session's **Manage Session & Execution** page, enter volunteer names and click **Save Volunteers**, then enter student/volunteer counts and click **Record Attendance**.
    - **Expected:** Volunteers and attendance numbers are saved and displayed.

25. **TC-25: Completion Report, School Confirmation & Feedback**
    - **Steps:** Submit a **Completion Report** as College, click **Confirm Programme Completion** as School, and submit a 1–5 star rating with comments.
    - **Expected:** Session status becomes `Completed`, `School Confirmed: Yes`, and feedback is listed.

26. **TC-26: Government Oversight Dashboard Monitoring**
    - **Steps:** Log in as **Gov Oversight (Demo)** (`oversight@schoolbridge.demo`) and open **District Oversight**.
    - **Expected:** Live counts (schools, colleges, requests, sessions), category bar chart, permission records, and audit logs load from the database.

27. **TC-27: Platform Admin Organisation Verification & Categories**
    - **Steps:** Log in as **Platform Admin (Demo)** (`admin@schoolbridge.demo`), click **Verify** on a `Pending` school, and add a new category under **Platform Categories**.
    - **Expected:** School status changes to `Verified` and the new category appears in the list.
