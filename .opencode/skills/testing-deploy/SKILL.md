---
name: testing-deploy
description: Write tests, run QA, and deploy the Freelancer Project Tracking app. Use when writing API tests, frontend tests, setting up deployment, or running test suites.
---

# Testing & Deployment Skill

## Backend Testing
- Framework: Jest + Supertest
- Test file naming: `*.test.js` in `server/tests/`
- Test structure:
  - Auth routes (register, login, protected routes)
  - CRUD for each resource
  - File upload endpoints
  - Error handling (404, 401, 403, validation)
- Use in-memory MongoDB (mongodb-memory-server) for tests

```bash
npm run test:server
```

## Frontend Testing
- Framework: Vitest + React Testing Library
- Test file naming: `*.test.jsx` in `client/src/`
- Test structure:
  - Component rendering
  - Form submissions
  - Auth guard behavior
  - Responsive layout checks (viewport mocking)

```bash
npm run test:client
```

## Deployment

### Backend (Render / Railway)
- Set environment variables: `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `EMAIL_*`
- Build command: `npm install`
- Start command: `node server/app.js`
- Add CORS origin for frontend domain

### Frontend (Vercel / Netlify)
- Build command: `npm run build`
- Output directory: `client/dist`
- Environment variables: `VITE_API_URL`

### Docker (optional)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["node", "server/app.js"]
```
