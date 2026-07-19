# Onboarding Tracker

A full-stack mini project/task tracker, inspired by SaaS onboarding tools like Rocketlane — built as interview prep to have a real, working, explainable project.

## What it does

- Sign up / log in (JWT auth)
- Create projects, each with its own task board
- Tasks have a title, assignee, due date, and status (To Do / In Progress / Done)
- Dashboard shows completion % and overdue task count per project, at a glance
- Overdue tasks are visually flagged both on the dashboard and inside each board

## Stack

**Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt password hashing
**Frontend:** React (Vite), React Router, Context API for auth state, plain CSS (no framework)

## How to run it (both phases together)

1. **Backend** — in one terminal:
   ```
   cd backend
   npm install
   # set up .env (see backend/README.md)
   npm run dev
   ```
   Runs on `http://localhost:5000`

2. **Frontend** — in a second terminal:
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Runs on `http://localhost:5173`

Both need to be running at the same time for the app to work — the frontend calls the backend's API directly.

## Architecture, in one picture

```
React (Vite)  --JWT in Authorization header-->  Express API  -->  MongoDB
   |                                                  |
Context API                                    Ownership checks
(auth state)                                   on every query
```

## The 60-second pitch (say this out loud a few times before the interview)

> "I built a mini onboarding/project tracker — think a scaled-down version of what Rocketlane itself does. Users sign up, create projects, and manage tasks on a Kanban-style board with statuses like To Do, In Progress, and Done. It's a full MERN-stack app: Express and MongoDB on the backend with JWT authentication, React on the frontend using Context API for auth state instead of pulling in Redux, since the app didn't need that complexity. The dashboard shows completion percentage and overdue task counts per project, calculated with a backend aggregation over each project's tasks. Every API route checks that the logged-in user actually owns the data they're requesting, so one user can't access another's projects even by guessing an ID in the URL. I built it in three phases — backend API first and tested it fully with Postman before touching any UI, then the React frontend, then the analytics layer on top."

## Things you should be ready to be asked (and can now answer honestly)

| Question | Your answer |
|---|---|
| "Why JWT and not sessions?" | Stateless — no server-side session storage needed, easy to scale horizontally since any server instance can verify the token independently |
| "What if I change the project ID in the URL to someone else's?" | Every query filters by `owner: req.user._id` (or via the parent project's owner for tasks) — you'd get a 404, not their data |
| "How does password security work here?" | bcrypt hashes the password in a Mongoose `pre("save")` hook before it ever touches the database — plaintext passwords are never stored |
| "What breaks if 10,000 users used this?" | The dashboard stats currently run one query per project (N+1 pattern) — at scale I'd rewrite it as a single MongoDB aggregation pipeline with `$lookup`. Also no pagination on project/task lists yet. |
| "Why Vite instead of Create React App?" | Faster dev server startup and hot reload — CRA is effectively deprecated at this point |
| "What would you add with more time?" | Real-time updates (WebSockets) instead of manual refetch after each action, drag-and-drop instead of a status dropdown, and a shared multi-user project view (currently tasks are single-owner only) |

## Project structure

```
onboarding-tracker/
  backend/    -> Express API, MongoDB models, JWT auth (see backend/README.md)
  frontend/   -> React UI (see frontend/README.md)
```

Each folder has its own README with setup details and design-decision notes specific to that layer.
