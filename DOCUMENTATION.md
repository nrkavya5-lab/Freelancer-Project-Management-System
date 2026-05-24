# Freelancer Project Tracking System - Documentation

## 1. About the Project

The **Freelancer Project Tracking System** is a full-stack web application designed for freelance professionals to manage their entire workflow from a single dashboard. It provides tools for managing clients, projects, tasks, invoices, time tracking, file storage, and reporting.

### Purpose

Freelancers often juggle multiple clients and projects simultaneously. This system centralizes all business operations — from initial client contact through project delivery and invoicing — eliminating the need for scattered tools and spreadsheets.

### Target Users

- Independent freelancers (developers, designers, writers, consultants)
- Small agency owners managing 2-10 clients
- Remote teams needing a lightweight project management solution

---

## 2. Tech Stack

### Frontend

| Technology | Purpose |
|-----------|---------|
| **React 18** | UI component library with hooks and suspense |
| **React Router 6** | Client-side routing with nested layouts |
| **Vite 5** | Fast dev server and production bundler |
| **Recharts 2** | Interactive charts (bar, line, pie, area) |
| **React Big Calendar** | Calendar views (month/week/day) |
| **React Beautiful DnD** | Drag-and-drop Kanban task board |
| **React Toastify** | Toast notifications |
| **React Modal** | Accessible modal dialogs |
| **Axios** | HTTP client with interceptors |
| **date-fns** | Date formatting and manipulation |
| **CSS3** | Responsive design with CSS variables and dark mode |

### Backend

| Technology | Purpose |
|-----------|---------|
| **Node.js** | JavaScript runtime |
| **Express 4** | Web framework and REST API |
| **Mongoose 8** | MongoDB ODM with schema validation |
| **MongoDB Atlas** | Cloud database |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Multer** | File upload handling |
| **PDFKit** | Invoice PDF generation |
| **Nodemailer** | Email notifications |
| **node-cron** | Scheduled jobs and reminders |

### Dev & Testing

| Technology | Purpose |
|-----------|---------|
| **Jest** | Backend unit/integration tests |
| **Supertest** | HTTP assertion testing |
| **Vitest** | Frontend component tests |
| **Testing Library** | React component testing |
| **Nodemon** | Auto-restart during development |

---

## 3. Architecture

### System Overview

```
┌─────────────────────────────────────────────┐
│                Browser                       │
│  React SPA (Vite build)                      │
│  Port 5173 (dev) / 5173 (prod)               │
└──────────────┬──────────────────────────────┘
               │ HTTP (REST JSON)
               ▼
┌─────────────────────────────────────────────┐
│          Express API Server                  │
│  /api/auth, /api/clients, /api/projects ...  │
│  Port 5000                                   │
└──────────────┬──────────────────────────────┘
               │ Mongoose ODM
               ▼
┌─────────────────────────────────────────────┐
│          MongoDB Atlas (Cloud)               │
│  9 Collections: users, clients, projects,    │
│  tasks, invoices, payments, files,           │
│  timeentries, activities                     │
└─────────────────────────────────────────────┘
```

### Frontend Structure

```
client/src/
├── components/           # Reusable UI components
│   ├── activity/         # Activity log component
│   ├── client-portal/    # Client portal views
│   ├── clients/          # Client card component
│   ├── common/           # Shared (Modal, Table, Toast, etc.)
│   ├── layout/           # Layout, Sidebar, Navbar, MobileNav
│   └── projects/         # Project card and progress bar
├── context/              # React Context providers
│   ├── AuthContext.jsx    # Auth state and token management
│   └── ThemeContext.jsx   # Dark/light theme toggle
├── hooks/                # Custom React hooks
├── pages/                # Page-level components (15 pages)
├── styles/               # CSS files
│   ├── variables.css     # CSS custom properties (light + dark)
│   ├── global.css        # Base styles and resets
│   ├── dark.css          # Dark mode overrides
│   └── responsive.css    # Mobile/tablet breakpoints
├── tests/                # Frontend component tests
└── utils/                # Helpers, constants, axios config
```

### Backend Structure

```
server/
├── config/               # Database and multer configuration
├── controllers/          # Request handlers per resource
├── middleware/            # Auth, error handling, async wrapper
├── models/               # Mongoose schemas (9 models)
├── routes/               # Express route definitions (12 route files)
├── tests/                # Backend API tests
├── uploads/              # Uploaded file storage
├── utils/                # Utility classes (AppError)
├── app.js                # Express app entry point
├── seed.js               # Database seeding script
└── serve_prod.js         # Production static file server
```

### Database Schema (MongoDB Collections)

| Collection | Key Fields | Relationships |
|-----------|-----------|---------------|
| **users** | name, email, password, role, avatar | — |
| **clients** | name, email, phone, company, status | createdBy → users |
| **projects** | title, description, status, budget, deadline | client → clients, createdBy → users |
| **tasks** | title, description, status, priority, dueDate | project → projects, assignedTo → users |
| **invoices** | invoiceNumber, amount, status, issueDate, dueDate | client → clients, project → projects |
| **payments** | amount, method, transactionId, paidDate | invoice → invoices |
| **files** | filename, originalName, mimeType, size | project → projects, uploadedBy → users |
| **timeentries** | hours, description, date | project → projects, task → tasks, user → users |
| **activities** | action, description, metadata | user → users, related resources |

---

## 4. Features — How to Use

### 4.1 Dashboard

**Location:** `/dashboard` (default home page)

The dashboard provides a bird's-eye view of your entire operation:

- **Stats Cards** — Total projects, active clients, upcoming deadlines, total earned
- **Task Overview** — Breakdown of tasks by status (todo, in progress, review, completed)
- **Upcoming Deadlines** — Next 5 approaching deadlines with project links
- **Invoice Status** — Summary of paid, unpaid, overdue invoices
- **Recent Activity** — Latest actions across the system

> **Tip:** All cards are clickable and navigate to the relevant detailed view.

### 4.2 Client Management

**Location:** `/clients`

**Features:**
- View all clients in a grid layout with contact cards
- Add new clients via modal form (name, email, phone, company, address)
- Click a client to view their detail page with linked projects and invoices
- Delete clients (with confirmation dialog)

**How to add a client:**
1. Navigate to **Clients** from the sidebar
2. Click **"Add Client"** button
3. Fill in name, email, and optional details
4. Click **Save** — the client appears in the grid immediately

### 4.3 Project Management

**Location:** `/projects`

**Features:**
- Grid view of all projects with status badges and progress bars
- Filter projects by status (All, Active, Completed, On Hold, Cancelled)
- Add/edit/delete projects
- Each project tracks: client, budget, deadline, description, status

**How to create a project:**
1. Go to **Projects** → Click **"Add Project"**
2. Select a client from the dropdown
3. Enter title, description, budget, and deadline
4. Choose initial status
5. Click **Save**

### 4.4 Task Board (Kanban)

**Location:** `/tasks`

The task board uses a drag-and-drop Kanban interface with four columns:

| Column | Description |
|--------|-------------|
| **To Do** | Tasks not yet started |
| **In Progress** | Tasks currently being worked on |
| **Review** | Tasks awaiting approval or QA |
| **Completed** | Finished tasks |

**How to use:**
- **Add a task:** Click the **"Add Task"** button, fill in title, description, priority, assignee, project, and due date
- **Move a task:** Drag and drop any task card between columns to update its status
- **Edit a task:** Click the task card to open the edit form
- **Delete a task:** Click the delete icon on the task card

> **Tip:** Tasks are color-coded by priority: 🔴 High, 🟡 Medium, 🟢 Low

### 4.5 Calendar

**Location:** `/calendar`

**Features:**
- Month, week, and day views (toggle via toolbar)
- Displays reminders and task deadlines
- Click any date to add a new reminder
- Click existing reminders to edit or delete

**Views:**
- **Month:** Overview of the entire month
- **Week:** Detailed weekly agenda
- **Day:** Hour-by-hour breakdown

### 4.6 Invoices

**Location:** `/invoices`

**Features:**
- List all invoices with status, amount, dates
- Create invoices linked to clients and projects
- Mark invoices as paid, partially paid, or overdue
- Download invoices as PDF
- View invoice details with line items

**How to create an invoice:**
1. Go to **Invoices** → Click **"Create Invoice"**
2. Select client and project
3. Set invoice date and due date
4. Add line items (description, quantity, rate)
5. Click **Save** — PDF download is available from the detail view

**Invoice Statuses:**
| Status | Meaning |
|--------|---------|
| Draft | Not yet sent to client |
| Sent | Delivered to client |
| Paid | Full payment received |
| Partial | Partial payment received |
| Overdue | Past due date |

### 4.7 Time Tracking

**Location:** `/time-tracking`

**Features:**
- Log hours against projects and tasks
- View time entries in a table with date filtering
- Track billable vs non-billable time
- Running total of hours per project

**How to log time:**
1. Go to **Time Tracking**
2. Click **"Log Time"**
3. Select a project (and optionally a task)
4. Enter hours, date, and description
5. Click **Save**

### 4.8 File Management

**Location:** `/files`

**Features:**
- Upload files and associate them with projects
- View all files in a sortable table
- Download files to your computer
- Delete files when no longer needed

**Supported file types:** PDF, images, documents, spreadsheets, archives (any file type accepted)

### 4.9 Reports & Charts

**Location:** `/reports`

The reports page provides six data visualization widgets:

| Chart | Type | What it shows |
|-------|------|---------------|
| **Earnings** | Bar chart | Monthly earnings over the past 12 months |
| **Project Status** | Pie chart | Distribution of projects by status |
| **Tasks Completed** | Line chart | Tasks completed per month |
| **Productivity** | Horizontal bar | Hours logged per user or per project (toggle) |
| **Pending Payments** | Summary card | Unpaid invoices with amounts and links |
| **Summary Stats** | Gradient cards | Total projects, clients, tasks, invoices |

### 4.10 Settings

**Location:** `/settings`

**Features:**
- View and edit profile information (name, email, phone)
- Upload profile avatar
- Toggle dark/light theme
- Configure notification preferences
- Change password

### 4.11 Dark Mode

Toggle between light and dark themes from:
- Settings page
- Theme toggle in the navbar

The dark mode uses CSS custom properties and persists your preference in `localStorage`.

### 4.12 Client Portal

**Location:** `/client-portal`

A dedicated view for clients to see their projects and invoices. Clients can:
- View project details and progress
- See invoice history and payment status
- View their contact information

---

## 5. API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create a new user account | No |
| POST | `/api/auth/login` | Login and receive JWT token | No |
| GET | `/api/auth/me` | Get current user profile | Yes |
| PUT | `/api/auth/updatedetails` | Update profile details | Yes |
| PUT | `/api/auth/updatepassword` | Change password | Yes |
| POST | `/api/auth/forgotpassword` | Send password reset email | No |
| PUT | `/api/auth/resetpassword/:token` | Reset password with token | No |

### Dashboard

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/dashboard/stats` | Get dashboard statistics | Yes |

### Clients

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/clients` | Get all clients | Yes |
| POST | `/api/clients` | Create a new client | Yes |
| GET | `/api/clients/:id` | Get single client | Yes |
| PUT | `/api/clients/:id` | Update client | Yes |
| DELETE | `/api/clients/:id` | Delete client | Yes |

### Projects

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/projects` | Get all projects | Yes |
| POST | `/api/projects` | Create a project | Yes |
| GET | `/api/projects/:id` | Get single project | Yes |
| PUT | `/api/projects/:id` | Update project | Yes |
| DELETE | `/api/projects/:id` | Delete project | Yes |

### Tasks

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tasks` | Get all tasks | Yes |
| POST | `/api/tasks` | Create a task | Yes |
| GET | `/api/tasks/:id` | Get single task | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| PUT | `/api/tasks/:id/status` | Update task status (for drag-drop) | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |

### Invoices

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices` | Get all invoices | Yes |
| POST | `/api/invoices` | Create an invoice | Yes |
| GET | `/api/invoices/:id` | Get single invoice | Yes |
| PUT | `/api/invoices/:id` | Update invoice | Yes |
| DELETE | `/api/invoices/:id` | Delete invoice | Yes |
| GET | `/api/invoices/:id/pdf` | Download invoice as PDF | Yes |

### Files

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/files` | Get all files | Yes |
| POST | `/api/files` | Upload a file | Yes |
| GET | `/api/files/:id` | Download a file | Yes |
| DELETE | `/api/files/:id` | Delete a file | Yes |

### Time Tracking

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/time` | Get all time entries | Yes |
| POST | `/api/time` | Create a time entry | Yes |
| PUT | `/api/time/:id` | Update time entry | Yes |
| DELETE | `/api/time/:id` | Delete time entry | Yes |

### Reports

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reports/earnings` | Monthly earnings data | Yes |
| GET | `/api/reports/project-status` | Project status breakdown | Yes |
| GET | `/api/reports/tasks-completed` | Tasks completed over time | Yes |
| GET | `/api/reports/productivity` | Hours logged per user/project | Yes |
| GET | `/api/reports/pending-payments` | Unpaid invoices summary | Yes |

### Reminders

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reminders` | Get all reminders | Yes |
| POST | `/api/reminders` | Create a reminder | Yes |
| PUT | `/api/reminders/:id` | Update reminder | Yes |
| DELETE | `/api/reminders/:id` | Delete reminder | Yes |

### Activities

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/activities` | Get activity log | Yes |

### Client Portal

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/client-portal/:clientId` | Get client portal data | Yes |

---

## 6. Authentication & Authorization

The system uses **JWT (JSON Web Tokens)** for authentication.

### How Auth Works

1. User registers or logs in via `/api/auth/login`
2. Server validates credentials and returns a signed JWT
3. Frontend stores the token in a cookie
4. Every API request includes the token in the `Authorization` header
5. Server middleware (`auth.js`) verifies the token on protected routes

### User Roles

| Role | Permissions |
|------|------------|
| **admin** | Full access — CRUD all resources, manage users |
| **freelancer** | CRUD own projects, clients, tasks, invoices |
| **client** | View-only access to assigned projects and invoices |

### Dev Bypass Mode

During development, the system includes a bypass authentication mode. A special token (`dev-bypass-token`) allows access without a real login, always authenticating as the default user (alex@example.com).

---

## 7. Development Guide

### Prerequisites

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **MongoDB** — local instance or Atlas cloud account
- **Git** for version control

### Setup Steps

```bash
# 1. Clone the repository
git clone https://github.com/nrkavya5-lab/Freelancer-Project-Tracking-System.git
cd Freelancer-Project-Tracking-System

# 2. Install all dependencies
npm run install:all
# Or manually:
cd server && npm install
cd ../client && npm install
cd ..

# 3. Configure environment
# Create server/.env with:
#   PORT=5000
#   MONGO_URI=REPLACE_WITH_YOUR_MONGODB_URI
#   JWT_SECRET=your_secret_key

# 4. Seed the database with demo data
cd server && npm run seed

# 5. Start development servers
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend + backend |
| `npm run server` | Start backend only |
| `npm run client` | Start frontend only |
| `npm run build` | Production build of frontend |
| `npm run test` | Run all tests |
| `npm run test:server` | Backend API tests |
| `npm run test:client` | Frontend component tests |
| `npm run seed` | Seed database with demo data |

### Production Deployment

```bash
# 1. Build the frontend
cd client && npm run build

# 2. Serve with the production server
cd ../server && node serve_prod.js
# Serves on http://localhost:5173
```

The production server (`serve_prod.js`) serves the Vite build output as static files and proxies API requests to the Express backend.

---

## 8. Testing

### Backend Tests

Located in `server/tests/`:

- **auth.test.js** — Tests registration, login, password reset
- **crud.test.js** — Tests CRUD operations for clients, projects, tasks, invoices

Run with: `npm run test:server`

### Frontend Tests

Located in `client/src/tests/`:

- **Login.test.jsx** — Login page rendering and form validation
- **Dashboard.test.jsx** — Dashboard data display
- **Layout.test.jsx** — Sidebar, navbar, responsive layout
- **CommonComponents.test.jsx** — Modal, DataTable, StatusBadge, Pagination

Run with: `npm run test:client`

---

## 9. Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=REPLACE_WITH_YOUR_MONGODB_URI

# JWT
JWT_SECRET=REPLACE_WITH_YOUR_JWT_SECRET
JWT_EXPIRE=30d

# Email (for password reset & notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=REPLACE_WITH_YOUR_EMAIL
EMAIL_PASS=REPLACE_WITH_YOUR_EMAIL_PASSWORD

# File Upload
MAX_FILE_SIZE=10485760
```

---

## 10. Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED` on startup | MongoDB not running | Start MongoDB or check Atlas connection string |
| `Not authorized, no token` | Missing auth header | Ensure frontend has valid token cookie |
| `Route not found` 404 | Wrong API path | Check the path matches routes in `app.js` |
| Blank page on production | Vite build failed | Run `npm run build` and check for errors |
| File upload fails | Uploads directory missing | Create `server/uploads/` directory |
| PDF download fails | PDFKit not installed | Run `npm install pdfkit` in server directory |

### Debug Mode

Check the browser console (F12) and server logs for detailed error messages. The API returns errors in the format:

```json
{
  "success": false,
  "message": "Error description"
}
```

---

## 11. Deployment

### Option A: Vercel + Render

1. **Frontend (Vercel)**: Connect your GitHub repo to Vercel, set build command to `cd client && npm run build`, output directory to `client/dist`
2. **Backend (Render)**: Deploy `server/` as a Node.js web service, set environment variables, use `node app.js` as start command
3. **Database**: MongoDB Atlas free tier

### Option B: Docker

A `Dockerfile` and `docker-compose.yml` are included for containerized deployment:

```bash
docker-compose up --build
```

This will start both the Node.js server and serve the production frontend.

### Option C: Manual VPS

```bash
# Install Node.js, MongoDB, and Git on your VPS
git clone <repo-url>
cd Freelancer-Project-Tracking-System
npm run build
npm run deploy
```

---

## 12. Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 13. License

This project is open source and available under the [MIT License](LICENSE).
