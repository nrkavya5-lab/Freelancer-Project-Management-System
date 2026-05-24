---
name: mongodb-schema
description: Design Mongoose schemas, indexes, aggregation pipelines, and seed data for the Freelancer Project Tracking app. Use when creating models, indexes, seeding, or aggregation queries.
---

# MongoDB Schema Skill

## Models

### User
```
name, email, password (hashed), role (admin|freelancer|team|client),
avatar, createdAt, resetPasswordToken, resetPasswordExpire
```

### Client
```
name, email, phone, company, address, website, notes, status (active|inactive),
avatar, createdBy (ref User), createdAt
```

### Project
```
title, description, client (ref Client), status (pending|in_progress|completed|on_hold),
priority (low|medium|high|urgent), budget, startDate, endDate, progress (0-100),
notes, attachments [], createdBy (ref User), createdAt
```

### Task
```
title, description, project (ref Project), assignedTo (ref User),
status (todo|in_progress|review|completed), priority, dueDate,
checklist [{ text, completed }], order (Number), createdAt
```

### Invoice
```
invoiceNumber (auto), client (ref Client), items [{ description, qty, rate, amount }],
subtotal, taxRate, taxAmount, total, status (paid|unpaid|partial|overdue),
dueDate, paidDate, notes, createdBy (ref User), createdAt
```

### Payment
```
invoice (ref Invoice), amount, method (cash|bank|card|online),
date, transactionId, notes, createdAt
```

### File
```
originalName, fileName, mimeType, size, category (document|image|zip|other),
project (ref Project), uploadedBy (ref User), version (Number), createdAt
```

### TimeEntry
```
user (ref User), project (ref Project), task (ref Task),
description, startTime, endTime, duration (minutes), billable (Boolean),
hourlyRate, createdAt
```

### Activity
```
user (ref User), action (create|update|delete), resource, resourceId,
details (Mixed), createdAt
```

## Indexes
- All `ref` fields: `user`, `client`, `project`, `task`, `invoice`
- Status fields for filter queries
- `createdAt` for sorting
- Compound indexes on `{ status, createdAt }` for filtered sorting
- Text indexes on `name`, `title`, `description` for search

## Seeding
- `server/seed.js` — 2 admins, 5 freelancers, 10 clients, 15 projects, 30 tasks, 20 invoices, 50 time entries
