# PulseFit Developer Documentation

> **Faculty Supervisor:** Abdul Jabbar • **Batch:** `2404E`  
> **Aptech eProject Team:** Alia Azam (`Student1584089`) • Eman Shafee Awan (`Student1566621`) • Sanjana (`Student1572653`) • Zahabia Hafeez (`Student1569917`)  
> **Complete Report:** [PulseFit_eProject_Documentation.pdf](./PulseFit_eProject_Documentation.pdf) | [PulseFit_eProject_Documentation.docx](./PulseFit_eProject_Documentation.docx)

## Tech Stack
- **Database**: MongoDB with Mongoose ODM (`server/models/*`)
- **Backend**: Node.js + Express.js (`server/server.js`, `server/routes/*`)
- **Authentication & Authorization**: `bcryptjs` (10 salt rounds) + `jsonwebtoken` (7-day Bearer JWT) + `ensureOwner()` resource authorization helper
- **Frontend**: React 18 + React Router v6 + Vite + `lucide-react` icons

## Environment Variables (`server/.env`)
| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/fitness_tracker` | MongoDB connection URI (Local or Atlas) |
| `JWT_SECRET` | *(required)* | Secret key used to sign/verify JWT auth tokens |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin for the React app |

## REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Create user, hash password, issue JWT
- `POST /api/auth/login` — Authenticate by username or email, issue JWT
- `GET /api/auth/me` — *(Protected)* Return logged-in user profile
- `PUT /api/auth/password` — *(Protected)* Verify current password and update hash

### Users & Preferences (`/api/users`) *(All Protected)*
- `PUT /api/users/profile` — Update own profile fields & avatar
- `PUT /api/users/preferences` — Update theme, units, goals, notifications, privacy
- `GET /api/users/export` — Export all user data as JSON (GDPR)
- `GET /api/users/search?q=` — Search public user profiles only (`isProfilePublic: true`)
- `POST /api/users/:id/follow` — Toggle follow and send follower notification

### Core Tracking Resources *(All Protected + `ensureOwner` verified)*
- **Workouts**: `GET /api/workouts`, `GET /api/workouts/:id`, `POST /api/workouts`, `PUT /api/workouts/:id`, `DELETE /api/workouts/:id`
- **Nutrition**: `GET /api/nutrition`, `POST /api/nutrition`, `PUT /api/nutrition/:id`, `DELETE /api/nutrition/:id`
- **Progress**: `GET /api/progress`, `POST /api/progress`, `DELETE /api/progress/:id`
- **Dashboard & Analytics**: `GET /api/dashboard`
- **Reminders**: `GET /api/reminders`, `POST /api/reminders`, `PUT /api/reminders/:id`, `DELETE /api/reminders/:id`
- **Notifications**: `GET /api/notifications`, `PUT /api/notifications/read-all`, `PUT /api/notifications/:id/read`, `DELETE /api/notifications/:id`
- **Support**: `GET /api/support`, `POST /api/support`, `DELETE /api/support/:id`

## Security & Authorization Design
1. **Password Security**: `User.js` hashes passwords in a Mongoose `pre('save')` hook using `bcryptjs` and strips `password` in `toSafeJSON()` and `protect()`.
2. **Route Protection**: Every private route passes through `protect` (`server/middleware/auth.js`), rejecting missing/invalid tokens with `401 Unauthorized`.
3. **Resource Isolation**: Every list query scopes to `{ user: req.user._id }`, and every single-record `GET`/`PUT`/`DELETE` calls `ensureOwner(doc.user, req.user._id, res)`, returning `403 Forbidden` on cross-user access attempts.
4. **Monitoring**: `server/middleware/logger.js` logs HTTP method, route, status code, and latency in milliseconds for performance tracking.

## Testing
Run the automated Node integration suite:
```bash
cd server
npm test
```
Tests verify unauthenticated blocking (`401`), registration & password sanitization, login validation, full CRUD across all modules, strict cross-user `403 Forbidden` isolation, dashboard aggregation, and profile privacy filtering.
