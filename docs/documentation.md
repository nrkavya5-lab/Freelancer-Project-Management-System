# Freelancer Project Tracking System — Documentation

## Table of Contents

1. [Overview](#1-overview)
2. [Tech Stack](#2-tech-stack)
3. [Features](#3-features)
   - [3.1 Dashboard](#31-dashboard)
   - [3.2 Client Management](#32-client-management)
   - [3.3 Project Management](#33-project-management)
   - [3.4 Task Board (Kanban)](#34-task-board-kanban)
   - [3.5 Calendar](#35-calendar)
   - [3.6 Invoice System](#36-invoice-system)
   - [3.7 Time Tracking](#37-time-tracking)
   - [3.8 File Management](#38-file-management)
   - [3.9 Reports & Charts](#39-reports--charts)
   - [3.10 Client Portal](#310-client-portal)
   - [3.11 Dark Mode](#311-dark-mode)
   - [3.12 Settings](#312-settings)
4. [Installation Guide](#4-installation-guide)
5. [Environment Variables](#5-environment-variables)
6. [API Endpoints](#6-api-endpoints)
7. [Project Structure](#7-project-structure)
8. [Architecture](#8-architecture)
9. [User Roles](#9-user-roles)
10. [Testing](#10-testing)
11. [License](#11-license)

---

## 1. Overview

The Freelancer Project Tracking System is a full-stack web application designed for freelance professionals to manage their entire business workflow from a single dashboard. It centralizes client management, project tracking, task organization, invoicing, time tracking, file storage, and reporting — eliminating the need for scattered tools and spreadsheets.

**Target Users:**
- Independent freelancers (developers, designers, writers, consultants)
- Small agency owners managing 2–10 clients
- Remote teams needing a lightweight project management solution

**Live demo credentials:**
- Admin: `admin@example.com` / `password123`
- Freelancer: `alex@example.com` / `password123`
- Client: `chris@example.com` / `password123`

---

## 2. Tech Stack

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18 | UI library with hooks |
| React Router | 6 | Client-side routing with nested layouts |
| Vite | 5 | Dev server and production bundler |
| Recharts | 2 | Interactive charts (bar, line, pie, area) |
| React Big Calendar | 1 | Calendar views (month, week, day) |
| React Beautiful DnD | 13 | Drag-and-drop Kanban task board |
| Axios | 1 | HTTP client with JWT interceptors |
| date-fns | 3 | Date formatting and manipulation |
| React Toastify | 9 | Toast notification system |
| React Modal | 3 | Accessible modal dialogs |
| CSS3 | — | Responsive design with CSS variables + dark mode |

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | JavaScript runtime |
| Express | 4 | Web framework and REST API |
| Mongoose | 8 | MongoDB ODM with schema validation |
| JWT (jsonwebtoken) | 9 | Authentication tokens |
| bcryptjs | 2 | Password hashing |
| Multer | 1 | File upload handling |
| PDFKit | 0.13 | Invoice PDF generation |
| Nodemailer | 6 | Email notifications (password reset, reminders) |
| node-cron | 3 | Scheduled jobs |
| cors | 2 | Cross-origin resource sharing |

### Development & Testing

| Technology | Purpose |
|-----------|---------|
| Jest + Supertest | Backend integration tests |
| Vitest + Testing Library | Frontend component tests |
| Nodemon | Auto-restart during development |

---

## 3. Features

### 3.1 Dashboard

**Route:** `/dashboard` (default home page)

The Dashboard provides a bird's-eye view of the entire operation with six data widgets:

- **Stats Cards** — Total projects, active clients, upcoming deadlines, total revenue (pulled from real-time database aggregations)
- **Task Overview** — Breakdown of tasks by status: To Do, In Progress, Review, Completed
- **Upcoming Deadlines** — Next 5 approaching deadlines with direct links to the associated project
- **Invoice Status Summary** — Paid, unpaid, and overdue invoice counts
- **Recent Activity Feed** — Latest 10 actions across the system (new clients, task updates, invoice creation)
- **Quick Action Buttons** — One-click shortcuts to add a client, project, task, or invoice

All stat cards and list items are clickable and navigate to the relevant detailed page.

### 3.2 Client Management

**Route:** `/clients` (list), `/clients/:id` (detail)

**Features:**
- Grid layout displaying client cards with name, company, email, phone, and status badge (Active / Inactive)
- Full CRUD via modal forms with client-side validation
- Client detail page showing:
  - Contact information (email, phone, company, address, website)
  - Linked projects table with status and budget
  - Invoices history for that client
  - Notes section
- Search by name or company name
- Delete with confirmation dialog

**Data fields stored:** name, email, phone, company, address, website, status, notes, createdBy reference.

### 3.3 Project Management

**Route:** `/projects` (list), `/projects/:id` (detail)

**Features:**
- Grid view of all projects with status badges, priority indicators, and progress bars
- Status filter tabs: All, Active (In Progress / Pending), Completed, On Hold, Cancelled
- Full CRUD with form validation
- Project detail page includes:
  - Description, client link, budget display, date range
  - Progress bar (0–100%)
  - Task list filtered to this project
  - Time entries for this project
  - File attachments scoped to this project
- Color-coded priority badges: Urgent (red), High (orange), Medium (blue), Low (gray)

**Project statuses:** Pending, In Progress, Completed, On Hold, Cancelled.

### 3.4 Task Board (Kanban)

**Route:** `/tasks`

This is the core task management interface using a drag-and-drop Kanban board with four columns:

| Column | Description |
|--------|-------------|
| To Do | Tasks not yet started |
| In Progress | Tasks currently being worked on |
| Review | Tasks awaiting approval or QA |
| Completed | Finished tasks |

**Features:**
- **Drag and drop** task cards between columns to update status instantly via API — uses `@hello-pangea/dnd` for smooth animations
- **Add Task** button opens a modal with fields: title, description, priority, assignee (user dropdown), project (select), due date (date picker)
- **Edit Task** — click any task card to open the edit form pre-populated with current values
- **Delete Task** — trash icon with confirmation dialog
- **Checklist support** — tasks can contain a subtask checklist with individual completion toggles
- **Color-coded by priority:** High (red border), Medium (yellow), Low (green)
- **Assignee avatars** displayed on each task card

### 3.5 Calendar

**Route:** `/calendar`

**Features:**
- Three view modes: Month, Week, Day (toggle via toolbar)
- Displays task deadlines and reminders as calendar events
- Click any date to create a new reminder inline
- Click existing events to edit or delete
- Integrated with React Big Calendar — navigation arrows to move between periods

### 3.6 Invoice System

**Route:** `/invoices` (list), `/invoices/:id` (detail)

**Features:**
- List view with sortable columns: invoice number, client, amount, status, issue date, due date
- Status badges with distinct colors: Paid (green), Unpaid (yellow), Partial (blue), Overdue (red), Draft (gray)
- Create invoice via modal with:
  - Client and project selection
  - Invoice date and due date
  - Tax rate input (percentage)
  - Dynamic line items (description, quantity, rate) with auto-calculated totals
- View invoice detail with full line-item breakdown, tax calculation, and subtotal/total display
- **PDF generation** — click "Download PDF" to generate and download a professionally formatted PDF invoice via PDFKit
- Payment tracking — mark invoices as paid, partial, or update overdue status
- Delete with confirmation

### 3.7 Time Tracking

**Route:** `/time-tracking`

**Features:**
- Log hours against projects (and optionally tasks)
- Data table with columns: project, description, duration, billable status, date
- Date range filter to narrow entries
- Billable / Non-billable toggle per entry
- Running total of hours displayed at the top
- Edit and delete existing entries

### 3.8 File Management

**Route:** `/files`

**Features:**
- Upload files via button click (Multer handles multipart uploads)
- Associate files with a specific project
- File table: filename, original name, MIME type, size, associated project, upload date
- Download files directly to local machine
- Delete files with confirmation
- Supported types: all common file types (PDF, images, documents, archives)
- Files stored on disk under `server/uploads/` with database metadata

### 3.9 Reports & Charts

**Route:** `/reports`

Six data visualization widgets powered by Recharts:

| Chart | Type | Data |
|-------|------|------|
| Earnings Overview | Bar chart | Monthly earnings over the past 12 months |
| Task Completion | Line chart | Tasks completed per month |
| Project Status | Pie chart | Distribution of projects by status |
| Productivity | Horizontal bar chart | Hours logged per user or per project |
| Pending Payments | Summary card | List of unpaid invoices with amounts and links |
| Summary Stats | Gradient cards | Total projects, clients, tasks, invoices |

All charts are fully responsive and update based on real database aggregations.

### 3.10 Client Portal

**Route:** `/client-portal`

A dedicated restricted view for client-role users to:
- View their assigned projects with progress
- See invoice history and payment status for their projects
- View their contact information
- No edit capabilities — read-only access scoped to their data

### 3.11 Dark Mode

Toggle between light and dark themes from:
- The navbar theme toggle button (sun/moon icon)
- The Settings page toggle

Dark mode uses CSS custom properties (defined in `variables.css`) and persists the user preference in `localStorage`. All components respect the theme switch without page reload.

### 3.12 Settings

**Route:** `/settings`

**Features:**
- View and edit profile: name, email, phone
- Upload profile avatar
- Toggle dark/light theme
- Change password with current password verification

---

## 4. Installation Guide

### Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher
- MongoDB (local instance or MongoDB Atlas cloud account)
- Git

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/nrkavya5-lab/Freelancer-Project-Tracking-System.git
cd Freelancer-Project-Tracking-System

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install

# 4. Go back to root
cd ..

# 5. Configure environment (see Section 5)
# Create server/.env with your MongoDB URI and JWT secret

# 6. Seed the database with demo data
cd server
npm run seed

# 7. Start development servers (from root)
npm run dev
```

The application will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Uploaded files:** http://localhost:5000/uploads/

### Production Build

```bash
# Build the frontend
cd client
npm run build

# Serve with production server
cd ../server
node serve_prod.js
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker compose up --build
```

The Docker setup:
- Multi-stage `Dockerfile` builds the frontend and serves it via the Express backend
- `docker-compose.yml` exposes port 5000 with environment variables from `server/.env`

### Environment Configuration

Set the following environment variables in the deployment dashboard (Render, Railway, etc.):

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | Set to `production` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secure string for token signing |
| `FRONTEND_URL` | URL of the deployed frontend (for CORS) |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port (default 587) |
| `SMTP_EMAIL` | SMTP account email |
| `SMTP_PASSWORD` | SMTP account password |
| `EMAIL_FROM` | From address for outgoing emails |

---

## 5. Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/freelancer-tracker?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d

# CORS
FRONTEND_URL=http://localhost:5173

# SMTP / Email (for password reset and reminders)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM=noreply@freelancertracker.com

# File Upload
MAX_FILE_SIZE=10485760
```

**IMPORTANT:** Never commit the `.env` file to version control. The repository includes `.gitignore` which ignores it by default.

---

## 6. API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user account | No |
| POST | `/api/auth/login` | Authenticate and receive JWT token | No |
| GET | `/api/auth/me` | Get current authenticated user profile | Yes |
| PUT | `/api/auth/updatedetails` | Update profile name/email | Yes |
| PUT | `/api/auth/updatepassword` | Change current password | Yes |
| POST | `/api/auth/forgotpassword` | Send password reset email | No |
| PUT | `/api/auth/resetpassword/:token` | Reset password with reset token | No |

### Dashboard

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/dashboard/stats` | Get aggregate dashboard statistics | Yes |

### Clients

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/clients` | List all clients | Yes |
| POST | `/api/clients` | Create a new client | Yes |
| GET | `/api/clients/:id` | Get single client with project/invoice counts | Yes |
| PUT | `/api/clients/:id` | Update client details | Yes |
| DELETE | `/api/clients/:id` | Delete a client | Yes |

### Projects

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/projects` | List all projects (supports status query filter) | Yes |
| POST | `/api/projects` | Create a new project | Yes |
| GET | `/api/projects/:id` | Get single project with task/time/file counts | Yes |
| PUT | `/api/projects/:id` | Update project details | Yes |
| DELETE | `/api/projects/:id` | Delete a project | Yes |

### Tasks

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tasks` | List all tasks (supports project, status, assignee filters) | Yes |
| POST | `/api/tasks` | Create a new task | Yes |
| GET | `/api/tasks/:id` | Get single task | Yes |
| PUT | `/api/tasks/:id` | Update task fields | Yes |
| PUT | `/api/tasks/:id/status` | Update task status only (for drag-and-drop) | Yes |
| DELETE | `/api/tasks/:id` | Delete a task | Yes |

### Invoices

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices` | List all invoices | Yes |
| POST | `/api/invoices` | Create a new invoice with line items | Yes |
| GET | `/api/invoices/:id` | Get single invoice with items | Yes |
| PUT | `/api/invoices/:id` | Update invoice details/status | Yes |
| DELETE | `/api/invoices/:id` | Delete an invoice | Yes |
| GET | `/api/invoices/:id/pdf` | Download invoice as PDF | Yes |

### Files

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/files` | List all uploaded files | Yes |
| POST | `/api/files` | Upload a new file (multipart/form-data) | Yes |
| GET | `/api/files/:id` | Download a file | Yes |
| DELETE | `/api/files/:id` | Delete a file (disk + DB record) | Yes |

### Time Tracking

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/time` | List time entries (supports date range, project filter) | Yes |
| POST | `/api/time` | Create a time entry | Yes |
| PUT | `/api/time/:id` | Update a time entry | Yes |
| DELETE | `/api/time/:id` | Delete a time entry | Yes |

### Reports

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reports/earnings` | Monthly earnings data for charts | Yes |
| GET | `/api/reports/project-status` | Project status distribution | Yes |
| GET | `/api/reports/tasks-completed` | Tasks completed over time | Yes |
| GET | `/api/reports/productivity` | Hours logged per user or project | Yes |
| GET | `/api/reports/pending-payments` | Unpaid and overdue invoices summary | Yes |

### Reminders

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reminders` | List all reminders | Yes |
| POST | `/api/reminders` | Create a new reminder | Yes |
| PUT | `/api/reminders/:id` | Update reminder details | Yes |
| DELETE | `/api/reminders/:id` | Delete a reminder | Yes |

### Activities

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/activities` | Get the activity log (latest first) | Yes |

### Client Portal

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/client-portal/:clientId` | Get client portal data (projects + invoices) | Client |

### Authentication Header

All protected endpoints require:

```
Authorization: Bearer <jwt_token>
```

---

## 7. Project Structure

```
Freelancer-Project-Tracking-System/
├── client/                          # React frontend (Vite)
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── activity/
│   │   │   │   └── ActivityLog.jsx
│   │   │   ├── client-portal/
│   │   │   │   └── ProjectView.jsx
│   │   │   ├── clients/
│   │   │   │   └── ClientCard.jsx
│   │   │   ├── common/
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── DataTable.jsx
│   │   │   │   ├── EmptyState.jsx
│   │   │   │   ├── Loader.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Pagination.jsx
│   │   │   │   ├── SearchInput.jsx
│   │   │   │   ├── StatusBadge.jsx
│   │   │   │   └── Toast.jsx
│   │   │   ├── layout/
│   │   │   │   ├── AuthLayout.jsx
│   │   │   │   ├── Layout.jsx
│   │   │   │   ├── MobileNav.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── projects/
│   │   │   │   ├── ProgressBar.jsx
│   │   │   │   └── ProjectCard.jsx
│   │   │   ├── AuthGuard.jsx
│   │   │   └── ErrorBoundary.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx        # Authentication state & JWT management
│   │   │   └── ThemeContext.jsx       # Dark/light theme toggle
│   │   ├── pages/
│   │   │   ├── Calendar.jsx
│   │   │   ├── ClientDetail.jsx
│   │   │   ├── ClientPortal.jsx
│   │   │   ├── Clients.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Files.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── InvoiceDetail.jsx
│   │   │   ├── Invoices.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ProjectDetail.jsx
│   │   │   ├── Projects.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Tasks.jsx
│   │   │   └── TimeTracking.jsx
│   │   ├── styles/
│   │   │   ├── dark.css               # Dark mode overrides
│   │   │   ├── global.css             # Base styles and resets
│   │   │   ├── responsive.css         # Mobile/tablet breakpoints
│   │   │   └── variables.css          # CSS custom properties (light + dark)
│   │   ├── tests/
│   │   │   ├── CommonComponents.test.jsx
│   │   │   ├── Dashboard.test.jsx
│   │   │   ├── Layout.test.jsx
│   │   │   ├── Login.test.jsx
│   │   │   └── setup.js
│   │   ├── utils/
│   │   │   ├── axios.js               # Axios instance with JWT interceptor
│   │   │   ├── constants.js
│   │   │   └── helpers.js
│   │   ├── App.jsx                    # Root component with router
│   │   └── main.jsx                   # Application entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── vitest.config.js
│
├── server/                           # Express backend
│   ├── config/
│   │   ├── db.js                     # MongoDB connection via Mongoose
│   │   └── multer.js                 # File upload configuration
│   ├── controllers/
│   │   └── authController.js         # Auth request handlers
│   ├── middleware/
│   │   ├── asyncHandler.js           # Async error wrapper
│   │   ├── auth.js                   # JWT verification + role authorization
│   │   └── error.js                  # Global error handler
│   ├── models/
│   │   ├── Activity.js               # Audit log schema
│   │   ├── Client.js                 # Client profile schema
│   │   ├── File.js                   # File metadata schema
│   │   ├── Invoice.js                # Invoice with line items schema
│   │   ├── Payment.js                # Payment transaction schema
│   │   ├── Project.js                # Project schema
│   │   ├── Task.js                   # Task with checklist schema
│   │   ├── TimeEntry.js              # Time log schema
│   │   └── User.js                   # User auth & role schema
│   ├── routes/
│   │   ├── activities.js
│   │   ├── auth.js
│   │   ├── clientPortal.js
│   │   ├── clients.js
│   │   ├── dashboard.js
│   │   ├── files.js
│   │   ├── invoices.js
│   │   ├── projects.js
│   │   ├── reminders.js
│   │   ├── reports.js
│   │   ├── tasks.js
│   │   └── time.js
│   ├── tests/
│   │   ├── auth.test.js              # Auth endpoint tests
│   │   └── crud.test.js              # CRUD endpoint tests
│   ├── uploads/                      # Uploaded file storage directory
│   ├── utils/
│   │   └── AppError.js               # Custom error class
│   ├── app.js                        # Express app entry point
│   ├── seed.js                       # Database seeder with demo data
│   ├── serve_prod.js                 # Production static file server
│   └── package.json
│
├── docs/
│   └── documentation.md              # This file
├── screenshots/                      # App screenshots for README
├── docker-compose.yml                # Docker Compose configuration
├── Dockerfile                        # Multi-stage Docker build
├── vercel.json                       # Vercel deployment config
├── package.json                      # Root scripts (dev, test, build)
└── README.md                         # Project overview
```

---

## 8. Architecture

### System Overview

```
┌─────────────────────────────────────────────┐
│               Browser (Client)               │
│     React SPA served by Vite (port 5173)     │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │   Pages  │  │Components│  │  Context   │  │
│  │ (18 pgs) │  │  (20+)   │  │ (Auth,     │  │
│  │          │  │          │  │  Theme)    │  │
│  └──────────┘  └──────────┘  └───────────┘  │
│         │           │              │         │
│         └───────────┴──────────────┘         │
│                      │                       │
│              Axios HTTP Client                │
│         (JWT interceptor, error handler)      │
└──────────────────────┬──────────────────────┘
                       │ REST API (JSON)
                       ▼
┌─────────────────────────────────────────────┐
│           Express API Server (port 5000)      │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │  Routes  │──│Controllers│──│ Middleware │  │
│  │ (12 files│  │ (1 file)  │  │ (auth,    │  │
│  │  + app)  │  │           │  │  error)   │  │
│  └──────────┘  └──────────┘  └───────────┘  │
│       │                                      │
│       ▼                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │  Models  │  │  Utils   │  │  Services  │  │
│  │ (9 Mong. │  │(AppError)│  │ (Multer,   │  │
│  │ schemas) │  │          │  │  PDFKit)   │  │
│  └──────────┘  └──────────┘  └───────────┘  │
└──────────────────────┬──────────────────────┘
                       │ Mongoose ODM
                       ▼
┌─────────────────────────────────────────────┐
│           MongoDB (Atlas or Local)           │
│                                              │
│  Collections:                                │
│  users, clients, projects, tasks,            │
│  invoices, payments, files,                  │
│  timeentries, activities                     │
└─────────────────────────────────────────────┘
```

### Client-Side Architecture

The frontend follows a component-based architecture with:

- **Context Providers** — `AuthContext` wraps the entire app providing user state, login/logout methods, and token management. `ThemeContext` provides dark mode toggling with localStorage persistence.
- **Protected Routing** — `AuthGuard` component wraps routes that require authentication, redirecting to `/login` if no token is present.
- **API Layer** — Centralized Axios instance in `utils/axios.js` with a request interceptor that attaches the JWT token from context and a response interceptor that handles 401 errors (auto-logout).
- **Layout System** — `Layout.jsx` provides the sidebar, navbar, and main content area wrappers. `AuthLayout.jsx` handles the login/register page styling.

### Server-Side Architecture

The backend follows a layered MVC-like pattern:

- **Routes** — Define URL patterns and attach middleware and controller references. Each resource has its own route file.
- **Middleware** — `auth.js` provides `protect` (JWT verification) and `authorize` (role-based access) middleware. `error.js` is a global error handler that catches all thrown errors and returns consistent JSON responses.
- **Models** — Mongoose schemas define the shape of data, validation rules, and relationships (references via ObjectId).
- **Controllers** — `authController.js` handles registration, login, password management, and token generation.
- The route files themselves contain the CRUD logic inline (querying models, sending responses) — this is an inline-controller pattern where each route file handles its own database operations.

### Authentication Flow

1. User submits credentials to `POST /api/auth/login`
2. Server validates email/password against the database (bcrypt compare)
3. On success, server signs a JWT containing the user ID and returns `{ token, user }`
4. Frontend stores the token in memory (AuthContext) and a cookie for persistence
5. Every subsequent API request includes the token in the `Authorization: Bearer <token>` header
6. Server middleware verifies the token on each protected route and attaches `req.user`
7. Role-based authorization restricts access to certain endpoints (e.g., admin-only operations)

**Dev Bypass Mode:** When the token `Bearer dev-bypass-token` is sent, the server bypasses JWT verification and authenticates as the default demo user (`alex@example.com`). This is useful for frontend development without requiring a running backend auth flow.

### Data Flow Example: Creating a Task

```
User drags task to "In Progress" column
  → React Beautiful DnD onDragEnd fires
  → Optimistic UI update (move card visually)
  → PUT /api/tasks/:id/status { status: "in_progress" }
  → Server middleware: protect → authorize → next
  → Route handler updates task in MongoDB
  → Response: { success: true, data: updatedTask }
  → On error, UI reverts to previous state
```

---

## 9. User Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| **admin** | Full system access | Create, read, update, delete all resources. Manage all clients, projects, tasks, invoices, files. View all reports and analytics. |
| **freelancer** | Standard user | Create, read, update, delete own records. Manage assigned projects and tasks. Create invoices for own clients. Log time against own projects. |
| **team** | Limited team member | Assigned tasks only. Can update task status and log time. Read-only access to assigned projects. Cannot create or delete clients/projects/invoices. |
| **client** | External client view | Read-only access to own projects and invoices via the Client Portal. Cannot create, update, or delete any resources. |

Role enforcement is implemented via the `authorize(...roles)` middleware function, which checks `req.user.role` against the permitted roles for each route.

---

## 10. Testing

### Backend Tests

Located in `server/tests/`:

| Test File | Description |
|-----------|-------------|
| `auth.test.js` | Registration, login, password reset, protected route access |
| `crud.test.js` | CRUD operations for clients, projects, tasks, invoices |

Run backend tests:

```bash
cd server
npm run test
# or from root:
npm run test:server
```

Backend tests use **Jest** with **Supertest** for HTTP assertions. The test configuration is in `server/jest.config.js`. Tests run against a real MongoDB instance (not mocked).

### Frontend Tests

Located in `client/src/tests/`:

| Test File | Description |
|-----------|-------------|
| `Login.test.jsx` | Login page rendering, form validation, error states |
| `Dashboard.test.jsx` | Dashboard data display and stat cards |
| `Layout.test.jsx` | Sidebar, navbar, mobile navigation |
| `CommonComponents.test.jsx` | Modal, DataTable, StatusBadge, Pagination, Loader |

Run frontend tests:

```bash
cd client
npm run test
# or from root:
npm run test:client
```

Frontend tests use **Vitest** with **@testing-library/react** and **jsdom** environment.

### Test Database

The backend test configuration uses the `MONGODB_URI` environment variable. When `NODE_ENV=test`, the app exports `{ app, dbPromise }` without starting the HTTP server, allowing Supertest to bind to it programmatically.

---

## 11. License

This project is open source and available under the [MIT License](../LICENSE).

---

*Documentation generated from the codebase. For additional information, refer to the [README](../README.md) or the [Deployment Guide](../DEPLOY.md).*
