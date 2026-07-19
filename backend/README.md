# Onboarding Tracker — Backend (Phase 1)

A mini project/task tracker backend, inspired by SaaS onboarding tools. Built with Express + MongoDB + JWT auth.

## Setup

1. Install dependencies:
   ```
   cd backend
   npm install
   ```

2. Create a `.env` file (copy `.env.example`) and fill in:
   - `MONGO_URI` — use a local MongoDB (`mongodb://127.0.0.1:27017/onboarding-tracker`) or a free MongoDB Atlas cluster
   - `JWT_SECRET` — any long random string

3. Run the server:
   ```
   npm run dev
   ```
   Server starts on `http://localhost:5000`

## Folder Structure

```
backend/
  config/db.js         -> MongoDB connection
  models/               -> Mongoose schemas: User, Project, Task
  middleware/auth.js    -> JWT verification middleware
  routes/                -> auth, project, task route handlers
  server.js              -> app entry point
```

## Data Model Relationships

```
User (1) ---owns---> (many) Project
Project (1) ---has---> (many) Task
```

Every Project and Task is scoped to the logged-in user via ownership checks — a user can only see/edit/delete their own data.

## API Reference (test with Postman)

### Auth

| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | /api/auth/signup | `{ name, email, password }` | Returns user + JWT token |
| POST | /api/auth/login | `{ email, password }` | Returns user + JWT token |

For all routes below, add header:
`Authorization: Bearer <token>`

### Projects

| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | /api/projects | `{ name, description }` | Create project |
| GET | /api/projects | — | List your projects |
| GET | /api/projects/:id | — | Get one project |
| PUT | /api/projects/:id | `{ name, description }` | Update project |
| DELETE | /api/projects/:id | — | Deletes project + all its tasks (cascade) |

### Tasks

| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | /api/tasks | `{ title, status, assignee, dueDate, project }` | `project` = project ID |
| GET | /api/tasks/project/:projectId | — | List tasks for a project |
| PUT | /api/tasks/:id | `{ title, status, assignee, dueDate }` | Update task |
| DELETE | /api/tasks/:id | — | Delete task |

`status` accepts only: `"To Do"`, `"In Progress"`, `"Done"`

## Design Decisions Worth Being Able to Explain in Interview

- **Password hashing**: bcrypt hash happens in a Mongoose `pre("save")` hook on the User model, not in the route — keeps hashing logic co-located with the schema and guarantees it always runs, even if a user is created elsewhere in the code later.
- **Ownership checks**: every Project/Task query filters by `owner`/`project.owner` tied to `req.user._id` from the JWT — this is what stops User A from reading or modifying User B's data (a common thing interviewers probe: "what if I change the ID in the URL?").
- **Cascade delete**: deleting a project also deletes its tasks explicitly in the route handler, since MongoDB doesn't do this automatically like a SQL foreign key `ON DELETE CASCADE` would.
- **JWT expiry**: set to 7 days — a real production app would likely pair this with a shorter-lived access token + refresh token, which is a known gap worth mentioning if asked "what would you improve."

## Known Limitations (good to proactively mention in the interview)

- `assignee` is a plain string, not a reference to a User — fine for a single-owner mini app, but wouldn't support real multi-user collaboration
- No pagination on GET routes — would matter at scale
- No rate limiting or request validation library (e.g., Joi/Zod) — manual checks only, which is a normal Phase 1 simplification but should be named as a known gap
