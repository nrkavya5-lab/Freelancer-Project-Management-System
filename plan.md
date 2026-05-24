# Freelancer Project Tracking System — Plan

## 1. Project Goal

Build a full-stack web application that helps freelancers, teams, and small agencies manage clients, projects, tasks, payments, invoices, files, time tracking, and reports — all in one dashboard.

## 2. Tech Stack

| Layer       | Technology         |
| ----------- | ------------------ |
| Frontend    | React + CSS3       |
| Backend     | Node.js + Express  |
| Database    | MongoDB (via Mongoose) |
| Auth        | JWT + bcrypt       |
| File Upload | Multer             |
| Notifications | Nodemailer       |
| PDF         | pdfkit / jspdf     |
| Charts      | Chart.js / recharts |

## 3. Modules (in build order)

1. **Authentication** — Register, login, logout, password reset, roles
2. **Dashboard** — Overview widgets, charts, recent activity
3. **Client Management** — CRUD, contact details, company info, notes
4. **Project Management** — CRUD, assign client, status, priority, budget, files, notes
5. **Task Tracking** — Kanban board, CRUD, assign, checklist, drag-and-drop
6. **Deadline Reminder** — Alerts, calendar view, email notifications
7. **Invoice & Payment** — Generate invoices, PDF download, payment tracking
8. **File Management** — Upload, download, categorize, version tracking
9. **Time Tracking** — Start/stop timer, manual entry, billable hours, reports
10. **Reports & Analytics** — Charts, earnings, completion rates, productivity

## 4. Pages

| Page             | Route             |
| ---------------- | ----------------- |
| Login/Register   | `/login`, `/register` |
| Forgot Password  | `/forgot-password` |
| Dashboard        | `/dashboard`      |
| Clients          | `/clients`        |
| Client Detail    | `/clients/:id`    |
| Projects         | `/projects`       |
| Project Detail   | `/projects/:id`   |
| Tasks / Kanban   | `/tasks`          |
| Calendar         | `/calendar`       |
| Invoices         | `/invoices`       |
| Invoice Detail   | `/invoices/:id`   |
| Files            | `/files`          |
| Time Tracking    | `/time-tracking`  |
| Reports          | `/reports`        |
| Settings         | `/settings`       |

## 5. Database Collections

- `users` — auth & roles
- `clients` — client profiles
- `projects` — project records
- `tasks` — task items
- `invoices` — invoice records
- `payments` — payment transactions
- `files` — file metadata
- `time_entries` — time logs
- `activities` — audit log

## 6. Architecture

```
React SPA (Frontend)
    ↓  REST API (JSON)
Express Server (Backend)
    ↓  Mongoose ODM
MongoDB (Database)
```

## 7. Roles & Permissions

| Role          | Description                        |
| ------------- | ---------------------------------- |
| Admin         | Full access                        |
| Freelancer    | Own projects, tasks, clients       |
| Team Member   | Assigned tasks only                |
| Client        | View progress, download invoices   |

## 8. Design Principles

- Fully responsive (mobile, tablet, desktop)
- Attractive colors, gradients, shadows, cards
- Emoji usage for visual cues
- All buttons and features functional
- Toast notifications for all actions
- Search, filter, pagination everywhere
