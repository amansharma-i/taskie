# Taskie

Taskie is a unified full-stack MERN task workspace packaged for a **single Vercel deployment**. The React + Material UI frontend, Vite dev server, and Express + Mongoose API (`client/lib` and `client/api/index.js`) live together inside `client/`.

## App Link: https://taskie-five.vercel.app/

## Features

- **Overview & 7-Day Activity Chart:** Live task counts (`Total`, `In progress`, `Completed`, `Overdue`) with a 7-day created vs. completed bar chart and a Due Soon focus list.
- **Kanban Board (`/board`):** Drag-and-drop tasks across `Todo`, `In progress`, and `Completed` columns with per-column quick add.
- **Quick Inline Capture:** Add tasks directly from the Overview bar by pressing `Enter`.
- **Subtasks, Tags & Pinning:** Attach checklist subtasks (toggleable live on the task detail view), `#tags`, due dates, priority levels, and pin important tasks to the top.
- **Focus Views:** Filter by `Due today`, `Overdue`, `Pinned`, or any `#tag` from the sidebar.
- **Bulk Actions & CSV Export:** Multi-select tasks to update status or delete in bulk, or export the current view to CSV.
- **Command Palette & Shortcuts:** Press `Ctrl + K` (or `Cmd + K`) to search tasks, switch views, or toggle light/dark mode; press `N` to create a new task.
- **SEO & Error Handling:** Open Graph, Twitter cards, JSON-LD `SoftwareApplication` schema, `robots.txt`, `sitemap.xml`, per-route document titles/descriptions, React `ErrorBoundary`, API retry states, and centralized Express error handling.

## Project Structure

```text
mern-task-tracker/
├── README.md
└── client/
    ├── api/
    │   └── index.js             # Vercel Serverless Function entry (mounts lib/app.js)
    ├── lib/                     # Express + Mongoose backend modules
    │   ├── app.js               # Express app, Helmet, CORS, health check, error middleware
    │   ├── db.js                # Serverless-cached MongoDB connection
    │   ├── controllers/         # Request handlers
    │   ├── middlewares/         # Validation, 404, centralized error handler
    │   ├── models/              # Task Mongoose schema (subtasks, tags, pinned, completedAt)
    │   ├── routes/              # /api/v1/tasks routes
    │   ├── services/            # Business logic & aggregations
    │   ├── utils/               # ApiError, ApiResponse, asyncHandler
    │   └── validators/          # express-validator rules
    ├── public/
    │   ├── favicon.svg
    │   ├── robots.txt
    │   └── sitemap.xml
    ├── src/
    │   ├── components/
    │   │   ├── common/          # CommandPalette, ErrorBoundary
    │   │   ├── layout/          # AppLayout (sidebar, topbar, deadlines)
    │   │   └── tasks/           # ActivityChart, TaskFormFields
    │   ├── hooks/               # useTasks, useDocumentHead
    │   ├── pages/               # Dashboard, Board, CreateTask, EditTask, TaskDetail, NotFound
    │   └── services/            # Axios API client
    ├── index.html               # SEO meta tags, Open Graph, Twitter, JSON-LD
    ├── package.json
    ├── vercel.json              # Vercel rewrites (/api/* -> api/index.js, SPA fallback)
    └── vite.config.js           # Mounts lib/app.js in dev server at /api
```

## Local Development

1. Copy `client/.env.example` to `client/.env` and set your MongoDB connection string:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/taskie?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

2. Install dependencies and start the unified dev server (runs both React and `/api/v1` on port `5173`):

```bash
cd client
npm install
npm run dev
```

3. Open `http://localhost:5173`.

## Deploying to Vercel (Single Deployment)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** and set **Root Directory** to `client`.
3. Add the `MONGODB_URI` environment variable in Vercel Project Settings.
4. Deploy — Vercel builds the Vite frontend into `dist/` and serves `/api/*` via `api/index.js` (`lib/app.js`).

## API Endpoints

Base path: `/api/v1`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service and database health check |
| `GET` | `/tasks` | List tasks (`search`, `status`, `priority`, `due`, `tag`, `pinned`, `sortBy`, `order`, `page`, `limit`) |
| `GET` | `/tasks/stats` | Summary counts, 7-day activity series, `dueSoon` list, and tag counts |
| `POST` | `/tasks` | Create a new task |
| `GET` | `/tasks/:id` | Get a single task by ID |
| `PUT` | `/tasks/:id` | Update a task (including subtasks, tags, pinned, status) |
| `DELETE` | `/tasks/:id` | Delete a task |
| `PATCH` | `/tasks/bulk` | Bulk update `status`, `priority`, or `pinned` for an array of `ids` |
| `DELETE` | `/tasks/bulk` | Bulk delete tasks by an array of `ids` |

## Production Build

```bash
cd client
npm run build
```
