---
name: backend-express
description: Build Express.js REST API routes, middleware, controllers for the Freelancer Project Tracking app. Use when creating API endpoints, middleware, file upload, PDF generation, or email notifications.
---

# Backend Express Skill

## Conventions
- Route files in `server/routes/` — one per resource
- Controllers in `server/controllers/` — business logic
- Middleware in `server/middleware/`
- Models in `server/models/`
- Config in `server/config/`

## Route Structure
```js
// server/routes/example.js
const router = require('express').Router();
const { list, get, create, update, remove } = require('../controllers/example');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, list)
  .post(protect, authorize('admin', 'freelancer'), create);

router.route('/:id')
  .get(protect, get)
  .put(protect, update)
  .delete(protect, remove);
```

## Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "optional message",
  "pagination": { "page": 1, "limit": 10, "total": 50 }
}
```

## Error Handling
- All routes wrapped in `asyncHandler` middleware
- Custom error class `AppError` with statusCode
- Central error handler in `server/middleware/error.js`

## File Upload
- Multer config in `server/config/multer.js`
- Uploads stored in `server/uploads/`
- Allowed types: PDF, images, ZIP, docs

## Dependencies
- `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`
- `multer`, `nodemailer`, `pdfkit`, `dotenv`, `cors`
