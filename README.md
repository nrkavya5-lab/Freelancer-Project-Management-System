# Freelancer Project Tracking System

A full-stack web application for freelancers to manage projects, tasks, clients, invoices, time tracking, and reporting — all in one place.

## Features

- **Dashboard** — Overview stats, upcoming deadlines, recent activities
- **Client Management** — CRUD operations with contact info and project history
- **Project Management** — Track project status, budget, deadlines per client
- **Task Board (Kanban)** — Drag-and-drop task management with status columns (Todo, In Progress, Review, Completed)
- **Calendar** — View reminders and deadlines in monthly/weekly/daily views
- **Invoice System** — Generate, track, and manage invoices with PDF download
- **Time Tracking** — Log hours per project/task with date range filtering
- **File Management** — Upload and organize project files
- **Reports & Charts** — Earnings, productivity, task completion, and payment insights with interactive charts
- **Client Portal** — Clients can view their project status and invoices
- **Dark Mode** — Toggle between light and dark themes
- **Responsive Design** — Works on desktop, tablet, and mobile

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB (Mongoose ODM) |
| Charts | Recharts |
| Calendar | React Big Calendar |
| Drag & Drop | React Beautiful DnD |
| Auth | JWT + bcrypt |
| PDF | PDFKit |
| Email | Nodemailer |
| File Upload | Multer |

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Projects
![Projects](screenshots/projects.png)

### Tasks (Kanban Board)
![Tasks](screenshots/tasks.png)

### Invoices
![Invoices](screenshots/invoices.png)

### Reports & Charts
![Reports](screenshots/reports.png)

### Calendar
![Calendar](screenshots/calendar.png)

### Clients
![Clients](screenshots/clients.png)

### Time Tracking
![Time Tracking](screenshots/time-tracking.png)

### Files
![Files](screenshots/files.png)

### Settings
![Settings](screenshots/settings.png)

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/nrkavya5-lab/Freelancer-Project-Tracking-System.git
cd Freelancer-Project-Tracking-System

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install

# Go back to root
cd ..
```

### Environment Variables

Create a `.env` file in the `server/` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Seed the Database

```bash
cd server
npm run seed
```

### Run the Application

```bash
# From root directory - runs both frontend and backend
npm run dev

# Or run separately:
npm run server   # Backend only (port 5000)
npm run client   # Frontend only (port 5173)
```

### Production Build

```bash
npm run build
npm run deploy
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | User registration |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET/POST/PUT/DELETE | `/api/clients` | Client CRUD |
| GET/POST/PUT/DELETE | `/api/projects` | Project CRUD |
| GET/POST/PUT/DELETE | `/api/tasks` | Task CRUD |
| GET/POST/PUT/DELETE | `/api/invoices` | Invoice CRUD |
| GET/POST/PUT/DELETE | `/api/files` | File management |
| GET/POST/PUT/DELETE | `/api/time` | Time entries |
| GET | `/api/reports` | Report data |
| GET/POST/DELETE | `/api/reminders` | Reminder management |
| GET | `/api/activities` | Activity log |
| GET | `/api/client-portal` | Client portal data |

## Project Structure

```
Freelancer-Project-Tracking-System/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── context/           # React context providers
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Page components
│   │   ├── styles/            # CSS styles
│   │   └── utils/             # Utility functions
│   └── package.json
├── server/                    # Express backend
│   ├── config/                # DB config
│   ├── controllers/           # Route controllers
│   ├── middleware/             # Auth, error handling
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API routes
│   ├── tests/                 # Backend tests
│   ├── app.js                 # Express app entry
│   └── seed.js                # Database seeder
├── package.json               # Root scripts
└── README.md
```

## Testing

```bash
# Run all tests
npm run test

# Backend tests only
npm run test:server

# Frontend tests only
npm run test:client
```

## License

MIT
