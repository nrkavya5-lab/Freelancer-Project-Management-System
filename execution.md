# Execution Plan — Blocks & Subblocks

---

## BLOCK 0 — Project Scaffolding

### 0.1 Initialize project structure
- Create root folders: `client/`, `server/`, `shared/`
- Initialize `package.json` for both client and server
- Create `.gitignore`, `README.md`

### 0.2 Setup backend skeleton
- `npm init` in server/
- Install: `express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `multer`, `nodemailer`, `pdfkit`
- Create `server/app.js` entry point
- Create `server/config/db.js` — MongoDB connection
- Create `.env` file template

### 0.3 Setup frontend skeleton
- Create React app with Vite in client/
- Install: `react-router-dom`, `axios`, `react-beautiful-dnd`, `chart.js`/`recharts`, `react-big-calendar`, `jspdf`
- Create folder structure: `components/`, `pages/`, `hooks/`, `context/`, `utils/`, `styles/`
- Setup `App.jsx` with React Router

### 0.4 Setup shared utilities
- Create `utils/validators.js` — shared validation
- Create `utils/constants.js` — shared constants (status enums, roles)
- Create `utils/helpers.js` — formatting helpers

---

## BLOCK 1 — Authentication Module

### 1.1 Backend — User Model & Auth APIs
- Create `server/models/User.js` — user schema (name, email, password, role, avatar, createdAt)
- Create `server/routes/auth.js`:
  - `POST /api/auth/register` — register user
  - `POST /api/auth/login` — login, return JWT
  - `POST /api/auth/forgot-password` — send reset email
  - `POST /api/auth/reset-password` — reset password
  - `GET /api/auth/me` — get current user
  - `PUT /api/auth/profile` — update profile
- Create `server/middleware/auth.js` — JWT verification middleware
- Create `server/middleware/role.js` — role-based access middleware

### 1.2 Backend — Password encryption
- Use bcryptjs for password hashing in User model pre-save hook
- Implement comparePassword method

### 1.3 Frontend — Login & Register Pages
- Create `pages/Login.jsx` — email/password form, validation, error display
- Create `pages/Register.jsx` — name/email/password/role form
- Create `pages/ForgotPassword.jsx` — email input form
- Create `pages/ResetPassword.jsx` — new password form
- Create `components/AuthGuard.jsx` — protected route wrapper
- Create `context/AuthContext.jsx` — global auth state with JWT storage

### 1.4 Frontend — Profile & Settings
- Create `pages/Settings.jsx` — update name, email, password, avatar upload
- Create `components/ProfileDropdown.jsx` — avatar, logout button

---

## BLOCK 2 — Dashboard Module

### 2.1 Backend — Dashboard APIs
- Create `server/routes/dashboard.js`:
  - `GET /api/dashboard/stats` — totals: projects, tasks, clients, invoices
  - `GET /api/dashboard/recent-activity` — last 10 activities
  - `GET /api/dashboard/upcoming-deadlines` — tasks due soon
  - `GET /api/dashboard/monthly-earnings` — earnings data for chart
  - `GET /api/dashboard/invoice-status` — paid/unpaid/overdue counts

### 2.2 Frontend — Dashboard Layout
- Create `pages/Dashboard.jsx`
- Create `components/dashboard/StatsCard.jsx` — icon, count, label, color
- Create `components/dashboard/ActivityFeed.jsx` — recent activities list
- Create `components/dashboard/DeadlineWidget.jsx` — upcoming deadlines
- Create `components/dashboard/EarningsChart.jsx` — monthly bar/line chart
- Create `components/dashboard/InvoiceStatusPie.jsx` — pie/donut chart
- Create `components/dashboard/ProgressWidget.jsx` — project progress bar
- Create `components/dashboard/ProjectTimeline.jsx` — timeline view
- Create `components/common/Loader.jsx` — loading spinner
- Create `components/common/Toast.jsx` — toast notification system

---

## BLOCK 3 — Client Management Module

### 3.1 Backend — Client Model & APIs
- Create `server/models/Client.js` — schema (name, email, phone, company, address, website, notes, status, avatar)
- Create `server/routes/clients.js`:
  - `GET /api/clients` — list with search, filter, pagination
  - `GET /api/clients/:id` — single client detail
  - `POST /api/clients` — create client
  - `PUT /api/clients/:id` — update client
  - `DELETE /api/clients/:id` — delete client
  - `GET /api/clients/:id/projects` — client's projects
  - `GET /api/clients/:id/payments` — client's payment history

### 3.2 Frontend — Client Pages
- Create `pages/Clients.jsx` — table with search, filter by status, pagination
- Create `pages/ClientDetail.jsx` — profile card, project list, payment history, notes
- Create `components/clients/ClientForm.jsx` — modal/form for add/edit
- Create `components/clients/ClientCard.jsx` — summary card for list view
- Create `components/clients/ClientNotes.jsx` — add/view notes section

---

## BLOCK 4 — Project Management Module

### 4.1 Backend — Project Model & APIs
- Create `server/models/Project.js` — schema (title, description, client, status, priority, budget, startDate, endDate, progress, notes, attachments)
- Create `server/routes/projects.js`:
  - `GET /api/projects` — list with search, filter (status, priority), pagination
  - `GET /api/projects/:id` — single project with tasks
  - `POST /api/projects` — create project
  - `PUT /api/projects/:id` — update project (including progress)
  - `DELETE /api/projects/:id` — delete project
  - `POST /api/projects/:id/notes` — add note
  - `POST /api/projects/:id/upload` — upload attachment

### 4.2 Frontend — Project Pages
- Create `pages/Projects.jsx` — card/grid view with filters
- Create `pages/ProjectDetail.jsx` — full project view with tabs (overview, tasks, files, notes)
- Create `components/projects/ProjectForm.jsx` — modal/form
- Create `components/projects/ProjectCard.jsx` — summary card
- Create `components/projects/ProgressBar.jsx` — percentage bar with color
- Create `components/projects/ProjectNotes.jsx` — notes section
- Create `components/projects/FileList.jsx` — attachment list

---

## BLOCK 5 — Task Tracking Module (Kanban)

### 5.1 Backend — Task Model & APIs
- Create `server/models/Task.js` — schema (title, description, project, assignedTo, status, priority, dueDate, checklist, order)
- Create `server/routes/tasks.js`:
  - `GET /api/tasks` — list with filters (project, assignedTo, status)
  - `GET /api/tasks/:id` — single task
  - `POST /api/tasks` — create task
  - `PUT /api/tasks/:id` — update task
  - `DELETE /api/tasks/:id` — delete task
  - `PUT /api/tasks/reorder` — update order/status (drag-drop)
  - `POST /api/tasks/:id/checklist` — add checklist item
  - `PUT /api/tasks/:id/checklist/:itemId` — toggle checklist item

### 5.2 Frontend — Task Board
- Create `pages/Tasks.jsx` — Kanban board with 4 columns (To Do, In Progress, Review, Completed)
- Create `components/tasks/KanbanBoard.jsx` — drag-and-drop board
- Create `components/tasks/KanbanColumn.jsx` — single column
- Create `components/tasks/TaskCard.jsx` — draggable task card
- Create `components/tasks/TaskForm.jsx` — create/edit task modal
- Create `components/tasks/TaskDetail.jsx` — full task detail modal
- Create `components/tasks/Checklist.jsx` — interactive checklist
- Create `components/tasks/TaskFilters.jsx` — filter bar

---

## BLOCK 6 — Deadline Reminder Module

### 6.1 Backend — Reminder APIs
- Create `server/routes/reminders.js`:
  - `GET /api/reminders` — get reminders
  - `GET /api/reminders/upcoming` — tasks due within 7 days
  - `GET /api/reminders/overdue` — overdue tasks
  - `POST /api/reminders/settings` — save notification preferences
- Implement email notification logic with node-cron / setTimeout

### 6.2 Frontend — Calendar & Reminders
- Create `pages/Calendar.jsx` — calendar view (react-big-calendar)
- Create `components/calendar/CalendarView.jsx` — month/week/day views
- Create `components/calendar/EventForm.jsx` — add/edit event
- Create `components/reminders/ReminderBanner.jsx` — alert banner for overdue
- Create `components/reminders/UpcomingList.jsx` — sidebar widget

---

## BLOCK 7 — Invoice & Payment Module

### 7.1 Backend — Invoice & Payment Models & APIs
- Create `server/models/Invoice.js` — schema (invoiceNumber, client, items, subtotal, tax, total, status, dueDate, paidDate, notes)
- Create `server/models/Payment.js` — schema (invoice, amount, method, date, transactionId)
- Create `server/routes/invoices.js`:
  - `GET /api/invoices` — list with filters
  - `GET /api/invoices/:id` — single invoice
  - `POST /api/invoices` — create invoice (auto-generate number)
  - `PUT /api/invoices/:id` — update invoice
  - `DELETE /api/invoices/:id` — delete invoice
  - `PUT /api/invoices/:id/status` — update payment status
  - `GET /api/invoices/:id/pdf` — generate/download PDF
  - `POST /api/invoices/:id/payment` — record payment
  - `POST /api/invoices/:id/reminder` — send payment reminder email

### 7.2 Frontend — Invoice Pages
- Create `pages/Invoices.jsx` — table with status badges, search, filter
- Create `pages/InvoiceDetail.jsx` — invoice view with print/PDF button
- Create `components/invoices/InvoiceForm.jsx` — line items, tax, discount
- Create `components/invoices/InvoiceBadge.jsx` — status badge (Paid/Unpaid/Partial/Overdue)
- Create `components/invoices/PaymentForm.jsx` — record payment modal
- Create `components/invoices/InvoicePreview.jsx` — printable invoice layout

### 7.3 PDF Generation
- Implement server-side PDF generation with pdfkit
- Style: company logo, address, line items, totals, payment terms
- Download button on invoice detail page

---

## BLOCK 8 — File Management Module

### 8.1 Backend — File Model & APIs
- Create `server/models/File.js` — schema (originalName, fileName, mimeType, size, category, project, uploadedBy, version)
- Create `server/routes/files.js`:
  - `POST /api/files/upload` — upload file (multer)
  - `GET /api/files` — list files with filters (project, category)
  - `GET /api/files/:id` — download file
  - `DELETE /api/files/:id` — delete file
  - `PUT /api/files/:id` — update file metadata

### 8.2 Frontend — File Pages
- Create `pages/Files.jsx` — grid/list view with category tabs
- Create `components/files/FileUploader.jsx` — drag-and-drop upload zone
- Create `components/files/FileCard.jsx` — file thumbnail/icon card
- Create `components/files/FileCategoryFilter.jsx` — filter chips
- Create `components/files/FileVersionBadge.jsx` — version number badge

---

## BLOCK 9 — Time Tracking Module

### 9.1 Backend — Time Entry Model & APIs
- Create `server/models/TimeEntry.js` — schema (user, project, task, description, startTime, endTime, duration, billable, hourlyRate)
- Create `server/routes/time.js`:
  - `POST /api/time/start` — start timer
  - `PUT /api/time/stop/:id` — stop timer
  - `POST /api/time/manual` — manual entry
  - `GET /api/time` — list entries with filters
  - `PUT /api/time/:id` — update entry
  - `DELETE /api/time/:id` — delete entry
  - `GET /api/time/report` — aggregated report (daily/weekly/monthly)

### 9.2 Frontend — Time Tracking Pages
- Create `pages/TimeTracking.jsx` — timer dashboard
- Create `components/time/Timer.jsx` — start/stop button with live counter
- Create `components/time/ManualEntryForm.jsx` — add time manually
- Create `components/time/TimeLogTable.jsx` — entries table
- Create `components/time/TimeReportChart.jsx` — bar chart of hours

---

## BLOCK 10 — Reports & Analytics Module

### 10.1 Backend — Report APIs
- Create `server/routes/reports.js`:
  - `GET /api/reports/earnings` — monthly/yearly earnings breakdown
  - `GET /api/reports/project-completion` — completion rates by status
  - `GET /api/reports/task-completion` — task completion over time
  - `GET /api/reports/productivity` — hours per user/project
  - `GET /api/reports/pending-payments` — unpaid invoices summary
  - `GET /api/reports/export` — export report as CSV/PDF

### 10.2 Frontend — Reports Pages
- Create `pages/Reports.jsx` — report dashboard with multiple chart types
- Create `components/reports/RevenueChart.jsx` — line/bar chart
- Create `components/reports/ProjectCompletionChart.jsx` — pie/donut chart
- Create `components/reports/TaskTrendChart.jsx` — area chart
- Create `components/reports/ProductivityTable.jsx` — hours table
- Create `components/reports/ExportButton.jsx` — CSV/PDF export

---

## BLOCK 11 — UI Polish & Responsive Design

### 11.1 Global Styles
- Create `styles/global.css` — CSS variables, reset, typography
- Create `styles/variables.css` — color palette, spacing, shadows, gradients
- Create `styles/responsive.css` — breakpoints, media queries

### 11.2 Component Library Polish
- Refine all buttons, cards, inputs, tables, modals, badges
- Add hover effects, transitions, animations
- Ensure all components are responsive (mobile-first)

### 11.3 Dark Mode
- Create `context/ThemeContext.jsx` — toggle light/dark
- Create `styles/dark.css` — dark mode overrides
- Add theme toggle button in navbar

### 11.4 Navigation & Layout
- Create `components/layout/Sidebar.jsx` — collapsible sidebar with nav links
- Create `components/layout/Navbar.jsx` — top bar with search, notifications, profile
- Create `components/layout/Layout.jsx` — main layout wrapper
- Create `components/layout/MobileNav.jsx` — bottom nav for mobile

---

## BLOCK 12 — Activity Logs & Notifications

### 12.1 Backend — Activity Model
- Create `server/models/Activity.js` — schema (user, action, resource, resourceId, details, createdAt)
- Create middleware to auto-log CRUD operations

### 12.2 Frontend — Activity & Notifications
- Create `components/activity/ActivityLog.jsx` — filterable log
- Create `components/activity/NotificationBell.jsx` — bell icon with count
- Create `components/activity/NotificationDropdown.jsx` — dropdown list

---

## BLOCK 13 — Client Portal

### 13.1 Backend — Client Access APIs
- `GET /api/client-portal/projects` — client's projects (read-only)
- `GET /api/client-portal/invoices` — client's invoices
- `POST /api/client-portal/requirements` — upload requirement files

### 13.2 Frontend — Client Portal Pages
- Create `pages/ClientPortal.jsx` — limited dashboard for client role
- Create `components/client-portal/ProjectView.jsx` — read-only project progress

---

## BLOCK 14 — Testing & Deployment

### 14.1 Backend Testing
- Write API tests for auth routes
- Write API tests for CRUD operations
- Test file upload/download

### 14.2 Frontend Testing
- Test page rendering
- Test form submissions
- Test responsive layouts

### 14.3 Deployment
- Create Dockerfile for server
- Create deployment scripts
- Configure environment variables for production
- Deploy backend to Render/Railway/Fly.io
- Deploy frontend to Vercel/Netlify
