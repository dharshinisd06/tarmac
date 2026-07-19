# Onboarding Tracker

A full-stack mini project/task tracker, inspired by SaaS onboarding tools like Rocketlane — built as interview prep to have a real, working, explainable project.

## What it does

* Sign up / log in (JWT auth)
* Create projects, each with its own task board
* Tasks have a title, assignee, due date, and status (To Do / In Progress / Done)
* Dashboard shows completion % and overdue task count per project, at a glance
* Overdue tasks are visually flagged both on the dashboard and inside each board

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

## Project structure

```
onboarding-tracker/
  backend/    -> Express API, MongoDB models, JWT auth (see backend/README.md)
  frontend/   -> React UI (see frontend/README.md)
```

Each folder has its own README with setup details and design-decision notes specific to that layer.

