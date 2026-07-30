# 🚀 CareerFlow — Premium Job Board Platform

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-career--flow--pi.vercel.app-0284C7?style=for-the-badge&logo=vercel&logoColor=white)](https://career-flow-pi.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Dhruvinpatel06%2FCareerFlow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Dhruvinpatel06/CareerFlow)
[![React](https://img.shields.io/badge/React-v19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express.js-Backend-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Vite](https://img.shields.io/badge/Vite-v8.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Currency](https://img.shields.io/badge/Currency-INR_%E2%82%B9-10B981?style=for-the-badge)](https://career-flow-pi.vercel.app)

<br />

**CareerFlow** is a modern, high-performance, full-stack Job Board Platform tailored for Indian tech hubs and international engineering roles. Designed with a **Royal Sapphire & Emerald Teal Glassmorphic UI**, mobile-first responsiveness, role-based workflows, and real-time application tracking.

[Explore Live Web App](https://career-flow-pi.vercel.app) · [Report Bug](https://github.com/Dhruvinpatel06/CareerFlow/issues) · [Request Feature](https://github.com/Dhruvinpatel06/CareerFlow/issues)

</div>

---

## ✨ Features at a Glance

* 📍 **Indian Localization & Regional Currency**: Built-in support for Indian cities (*Bengaluru, Mumbai, Delhi, Pune, Remote India*), Indian phone number formats (`+91`), Indian candidate names (*Aarav Sharma, Ishaan Verma, Ananya Iyer*), and Indian Rupee formatting (`₹35,00,000 - ₹50,00,000`).
* 📱 **Mobile-First Responsive UI/UX**: Built with custom Vanilla CSS design tokens, glassmorphic headers, horizontal touch-scrolling tag filters, single-column mobile cards, and touch-optimized modal dialogs.
* 💼 **Interactive Job Search & Filtering**: Multi-criteria search by keyword, location, job category, job type (*Full-time, Part-time, Contract*), and experience level (*Entry, Mid, Senior*).
* 📄 **Resume Engine & Application Pipeline**: Document upload support (`.pdf`, `.doc`, `.docx`, `.txt`) with Multer and candidate cover letter submissions.
* 🔄 **Application Lifecycle Tracking**: Live status workflow — **Pending** → **Reviewing** → **Interviewing** → **Accepted** / **Rejected** with real-time status update toasts.
* 🔔 **Smart Notification Center**: Unread alert badges and dropdown notifications for candidate status updates and employer candidate alerts.
* 📊 **Admin Platform Analytics & User Management**: Interactive statistics bar charts for application status distributions, job categories, and administrative user management (`admin@jobboard.com`).

---

## 🔑 Demo Credentials

Test the live application instantly with pre-configured accounts:

| Role | Name | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| 👑 **System Admin** | System Administrator | `admin@jobboard.com` | `admin123` | Analytics dashboard, platform statistics, user deletion |
| 👤 **Candidate** | Aarav Sharma | `alice@gmail.com` | `password` | Search jobs, upload resume, submit cover letters, track applications |
| 🏢 **Employer** | Demis Hassabis (*Google DeepMind*) | `demis@deepmind.com` | `password` | Post new listings, toggle job status, advance candidate status |

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[Client Browser / Mobile Device] -->|HTTPS Requests| B[Vercel Serverless CDN]
    B -->|Static SPA Assets| C[React 19 + Vite Frontend]
    B -->|API Requests /api/*| D[Express.js Serverless Handler]
    D -->|Queries & Operations| E[Resilient JSON/SQLite Storage Engine]
    D -->|Resume Uploads| F[Multer Storage Engine]
```

---

## 💻 Tech Stack

### Frontend
* **Core**: React 19, Vite 8
* **Styling**: Vanilla CSS (Custom Design System with CSS Tokens, Glassmorphism, and Dark/Light Elevation Shadows)
* **Icons**: `lucide-react`

### Backend
* **Runtime**: Node.js & Express.js (Serverless-compatible)
* **Storage Engine**: Resilient JSON / SQLite Data Engine for serverless cloud persistence
* **File Processing**: Multer for document upload parsing

---

## 🛠️ How to Run Locally

### Prerequisites
* [Node.js](https://nodejs.org) (v18.0.0 or higher)
* `npm` (v9.0.0 or higher)

### ⚡ 1-Click Launch (Windows)
Double-click `run.bat` in the root directory. It automatically installs dependencies and starts both the Express backend (`http://localhost:5000`) and Vite React frontend (`http://localhost:5173`).

### 📦 Manual Setup

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Dhruvinpatel06/CareerFlow.git
   cd CareerFlow
   ```

2. **Start Backend Server**:
   ```bash
   cd backend
   npm install
   npm start
   ```
   *Backend runs on `http://localhost:5000` and automatically seeds initial mock data.*

3. **Start Frontend App**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
   *Frontend web app opens at `http://localhost:5173`.*

---

## 🗄️ Database Schema

```sql
-- Employers
CREATE TABLE employers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  company_name TEXT NOT NULL,
  website TEXT,
  bio TEXT,
  logo_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Candidates
CREATE TABLE candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  phone TEXT,
  bio TEXT,
  title TEXT,
  skills TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Job Listings
CREATE TABLE job_listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employer_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT NOT NULL,
  benefits TEXT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL,
  salary_range TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT DEFAULT 'Open',
  views_count INTEGER DEFAULT 0,
  applications_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Job Applications
CREATE TABLE job_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  candidate_id INTEGER NOT NULL,
  resume_id INTEGER,
  status TEXT DEFAULT 'Pending',
  cover_letter TEXT,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🌐 Cloud Deployment (Vercel)

The application is pre-configured for 1-click serverless deployment via `vercel.json` and root `api/index.js`.

* **Production URL**: [https://career-flow-pi.vercel.app](https://career-flow-pi.vercel.app)
* **Continuous Integration**: Pushing to `main` automatically triggers production builds on Vercel.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/Dhruvinpatel06">Dhruvin Patel</a></sub>
</div>
