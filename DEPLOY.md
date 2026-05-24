# ─── Backend (Render / Railway) ─────────────────────────────────
# Build command:
#   npm install && cd client && npm install && npm run build
# Start command:
#   node server/app.js
# Environment variables to set in dashboard:
#   NODE_ENV=production
#   MONGODB_URI=<your atlas uri>
#   JWT_SECRET=<random string>
#   FRONTEND_URL=<vercel/netlify url>
#   SMTP_*, EMAIL_FROM (optional)
# Health check path: /api/auth/login
#
# ─── Frontend (Vercel / Netlify) ────────────────────────────────
# Build command: npm run build
# Output directory: client/dist
# Environment variable:
#   VITE_API_URL=https://your-backend.onrender.com/api
#
# ─── Docker ─────────────────────────────────────────────────────
# Build:
#   docker build -t freelancer-tracker .
# Run:
#   docker run -p 5000:5000 --env-file server/.env freelancer-tracker
# Or with docker-compose:
#   docker-compose up -d
