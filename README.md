# CareerFlow - Job Board Platform

A complete full-stack Job Board Platform built with **Express.js**, **React/Vite**, and **SQLite**.

## Features

1.  **Job Listings**: Explore open jobs with interactive filtering (by text, location, category, job type, and experience level). Double-column layout allows reviewing details without page swaps.
2.  **Applications & Resumes**: Candidates can upload resume files (PDF, DOC, DOCX, TXT) and submit applications with custom cover letters.
3.  **Status Tracking**: Candidates can check the status of their applications (Pending, Reviewing, Interviewing, Accepted, Rejected).
4.  **Notifications**: Real-time notifications for candidates when application status changes, and for employers when candidates apply.
5.  **Employer Portal**: Post new jobs, manage active listings (toggle open/closed status), and advance candidates throu gh recruitment stages.
6.  **Admin Panel**: Reporting dashboard summarizing platform metrics, application status distribution, job categories, and user management capabilities.
7.  **Pair Programming Sandbox Banner**: Quick login buttons to switch between Candidate, Employer, and Admin perspectives instantly.

---

## Technical Stack

*   **Backend**: Node.js & Express.js.
*   **Database**: SQLite (`sqlite3`) with pre-seeded mock data.
*   **Uploads**: Multer handling document storage.
*   **Frontend**: React & Vite, customized with Vanilla CSS.
*   **Icons**: Lucide React.
*   **Theme**: Bright sky blue/teal theme (No purple theme).

---

## How to Run locally

### Prerequisite
Ensure [Node.js](https://nodejs.org) (v18+) is installed.

### Option 1: Run manually

1.  **Start Backend**:
    ```bash
    cd backend
    npm install
    npm start
    ```
    *The server runs at [http://localhost:5000](http://localhost:5000) and automatically seeds the database on first start.*

2.  **Start Frontend**:
    ```bash
    cd ../frontend
    npm install
    npm run dev
    ```
    *The client app runs at [http://localhost:5173](http://localhost:5173).*

---

## Database Schema Details

*   **Employers**: ID, name, email, company_name, website, bio, logo_url.
*   **Candidates**: ID, name, email, phone, bio, title, skills, github_url, linkedin_url.
*   **Job Listings**: ID, employer_id, title, description, requirements, benefits, location, type, salary_range, experience_level, category, status.
*   **Resumes**: ID, candidate_id, file_name, file_url.
*   **Job Applications**: ID, job_id, candidate_id, resume_id, status, cover_letter.
*   **Notifications**: ID, employer_id, candidate_id, message, is_read.
