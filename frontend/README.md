# Onboarding Tracker — Frontend (Phase 2)

React (Vite) frontend connected to your Phase 1 backend.

## Setup

1. Make sure your **backend is already running** on `http://localhost:5000` (from Phase 1) — this frontend expects it.

2. Install dependencies:
   ```
   cd frontend
   npm install
   ```

3. Run the dev server:
   ```
   npm run dev
   ```
   Open the URL it prints — usually `http://localhost:5173`

## Pages

| Route | Page | What it does |
|---|---|---|
| `/signup` | Signup | Create account, auto-logs in, redirects to dashboard |
| `/login` | Login | Log in, redirects to dashboard |
| `/dashboard` | Dashboard | List your projects, create new ones, click a project to open its board |
| `/projects/:id` | Project Board | Kanban-style board (To Do / In Progress / Done), create tasks, change status via dropdown, overdue tasks highlighted in red |

## How auth is wired

- On login/signup, the backend's JWT `token` is stored in `localStorage` along with basic user info.
- `src/api/api.js` centralizes every backend call and automatically attaches `Authorization: Bearer <token>` to each request.
- `AuthContext` (`src/context/AuthContext.jsx`) shares login state across the app via React Context, so any component can check `useAuth().user` without prop-drilling.
- `ProtectedRoute` in `App.jsx` redirects to `/login` if there's no logged-in user — this is what stops someone from reaching `/dashboard` directly via URL without logging in.

## Design decisions worth explaining in interview

- **Why Context instead of Redux/Zustand**: app is small (one auth concern, no complex cross-cutting state), so React's built-in Context + useState is enough — pulling in a state library would be over-engineering for this scope. Good answer if asked "why didn't you use Redux."
- **Why a centralized `api.js` instead of `fetch` calls in each component**: single place to change the base URL, attach auth headers, and handle error parsing — if the backend URL or auth scheme changes, only one file needs updating.
- **Overdue detection is computed on the frontend** (`isOverdue()` in `ProjectBoard.jsx`) by comparing `dueDate` to today, rather than the backend flagging it — keeps the backend stateless/simple; a tradeoff worth naming: if the definition of "overdue" ever needs to be consistent across multiple frontends (web + mobile), it would be safer to compute it server-side instead.

## Known limitations (Phase 3 will address these)

- No dashboard analytics yet (completion %, overdue count summary) — that's Phase 3
- No loading skeletons — just plain "Loading..." text
- No toast notifications for success actions (e.g., "Task created") — errors show, but successes are silent
- No form validation beyond browser-native `required`
