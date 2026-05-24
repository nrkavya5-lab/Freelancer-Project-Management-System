# Agents & Workflow for Development

---

## Agent Roles (Team of 4)

### Agent 1 — Frontend UI Developer
**Focus:** All React components, pages, routing, state management
**Blocks:** 0.3, 1.3–1.4, 2.2, 3.2, 4.2, 5.2, 6.2, 7.2, 8.2, 9.2, 10.2, 11, 12.2, 13.2
**Deliverables:**
- All pages listed in plan.md
- Reusable component library
- Responsive CSS with dark mode
- Auth guard, layout, sidebar, navbar
- Toast notifications system

### Agent 2 — Backend API Developer
**Focus:** All Express routes, middleware, API logic
**Blocks:** 0.2, 1.1–1.2, 2.1, 3.1, 4.1, 5.1, 6.1, 7.1, 8.1, 9.1, 10.1, 12.1, 13.1
**Deliverables:**
- All REST API endpoints
- Auth middleware (JWT + roles)
- File upload with Multer
- PDF generation with pdfkit
- Email notifications with Nodemailer

### Agent 3 — Database & Auth Specialist
**Focus:** MongoDB schema design, indexes, auth system, data validation
**Blocks:** 1.1–1.2, all model files, data seeding, aggregation pipelines
**Deliverables:**
- All Mongoose models (User, Client, Project, Task, Invoice, Payment, File, TimeEntry, Activity)
- Database indexes
- bcrypt + JWT auth system
- Data seed scripts for demo
- Aggregation queries for reports

### Agent 4 — Reports, Testing & QA
**Focus:** Charts, PDF exports, testing, deployment
**Blocks:** 10, 7.3, 14, 11 (responsive testing)
**Deliverables:**
- Report charts with recharts
- CSV/PDF export
- Invoice PDF template
- End-to-end testing
- Responsive design QA
- Deployment scripts

---

## Workflow

### Phase 1 — Foundation (Blocks 0–1)
```
Week 1:
  ├── Day 1: Agent 1+2 → Scaffold project (Block 0)
  ├── Day 2: Agent 3 → User model + Auth backend (Block 1.1–1.2)
  ├── Day 3: Agent 1 → Login/Register pages (Block 1.3)
  └── Day 4: Agent 1 → Settings + Profile (Block 1.4)
```

### Phase 2 — Core Features (Blocks 2–5)
```
Week 2:
  ├── Day 1: Agent 2 → Dashboard APIs (Block 2.1)
  ├── Day 2: Agent 1 → Dashboard UI (Block 2.2)
  ├── Day 3: Agent 2+3 → Client CRUD APIs (Block 3.1)
  ├── Day 4: Agent 1 → Client pages (Block 3.2)
  └── Day 5: Agent 2+3 → Project CRUD APIs (Block 4.1)

Week 3:
  ├── Day 1: Agent 1 → Project pages (Block 4.2)
  ├── Day 2: Agent 2+3 → Task APIs (Block 5.1)
  └── Day 3–5: Agent 1 → Kanban board (Block 5.2)
```

### Phase 3 — Business Logic (Blocks 6–9)
```
Week 4:
  ├── Day 1: Agent 2+3 → Reminder APIs + Calendar (Block 6.1)
  ├── Day 2: Agent 1 → Calendar page + reminders (Block 6.2)
  ├── Day 3: Agent 2+3 → Invoice + Payment APIs (Block 7.1)
  ├── Day 4: Agent 1 → Invoice pages (Block 7.2)
  └── Day 5: Agent 4 → PDF generation (Block 7.3)

Week 5:
  ├── Day 1: Agent 2+3 → File APIs (Block 8.1)
  ├── Day 2: Agent 1 → File pages (Block 8.2)
  ├── Day 3: Agent 2+3 → Time Entry APIs (Block 9.1)
  └── Day 4–5: Agent 1 → Time tracking UI (Block 9.2)
```

### Phase 4 — Analytics & Polish (Blocks 10–14)
```
Week 6:
  ├── Day 1: Agent 2+3 → Report APIs (Block 10.1)
  ├── Day 2–3: Agent 4 → Charts UI + Reports (Block 10.2)
  └── Day 4–5: Agent 1 → UI polish + Dark mode (Block 11)

Week 7:
  ├── Day 1: Agent 2+3 → Activity logs (Block 12)
  ├── Day 2–3: Agent 1 → Client portal (Block 13)
  └── Day 4–5: Agent 4 → Testing + Deployment (Block 14)
```

---

## Communication Protocol

- **Daily Standup** — 10 min, each agent shares: what done, what next, blockers
- **Code Reviews** — Cross-review PRs between Frontend (Agent 1) and Backend (Agent 2)
- **API Contract** — Agent 2 documents all endpoints; Agent 1 follows the contract
- **Shared Types** — `shared/utils/constants.js` maintained by Agent 3
- **Git Branches** — feature branches per Block (e.g., `block-1-auth`, `block-3-clients`)

---

## Tools & Commands

```bash
# Development
npm run dev          # Start both frontend + backend
npm run server       # Start backend only
npm run client       # Start frontend only

# Testing
npm run test         # Run all tests
npm run test:server  # Backend tests
npm run test:client  # Frontend tests

# Build
npm run build        # Production build
npm run deploy       # Deploy to production
```
