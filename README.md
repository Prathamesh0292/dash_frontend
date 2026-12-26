# TaskFlow — Task Management Dashboard (Frontend)

A standalone, responsive Task Management Dashboard built with **React**, **JavaScript**, **Vite**, **React Router**, **Axios**, and **Tailwind CSS**.

This repository contains **only the frontend application**. The backend REST API is maintained separately in a Java Spring Boot repository (default local address: `http://localhost:8080`).

## Features

- **Dashboard Overview**: Live statistics for Total, Pending, In Progress, Completed, and Overdue tasks, plus status breakdown and priority distribution charts.
- **Full Task CRUD**: Create, view (dedicated detail page), edit, and delete tasks with confirmation dialogs and toast notifications.
- **Task Workflow**: Support for `PENDING`, `IN_PROGRESS`, and `COMPLETED` statuses with quick inline status updates.
- **Priorities**: `LOW`, `MEDIUM`, and `HIGH` priority badges and sorting.
- **Search & Filtering**: Debounced keyword search across title, description, and assignee; status and priority filters; multi-option sorting; pagination.
- **Kanban Board View**: Visual stage-based view grouped by task status (`/board`).
- **Resilient UX**: Dedicated loading, error (with retry and API URL visibility), and empty states.
- **Responsive Design**: Collapsible mobile navigation drawer, fixed desktop sidebar, and adaptive layouts.

## Project Architecture

```text
src/
├── assets/          # Static brand assets (logo SVG)
├── components/
│   ├── common/      # Reusable primitives (Button, Modal, ConfirmDialog, Spinner, EmptyState, ErrorBanner, Toast, Pagination)
│   ├── dashboard/   # StatCard, StatusBreakdown, PriorityChart, RecentTasks
│   ├── layout/      # AppLayout, Sidebar, Topbar
│   └── tasks/       # TaskBadges, TaskCard, TaskFilters, TaskForm, TaskModal, TaskTable
├── context/         # TaskContext (REST state & actions), ToastContext
├── hooks/           # useTasks, useToast, useDebounce, useTaskFilters
├── pages/           # DashboardPage, TasksPage, BoardPage, TaskDetailPage, NotFoundPage
├── services/        # api.js (Axios instance & error extraction), taskService.js (REST CRUD)
├── utils/           # constants.js, formatters.js
└── __tests__/       # Vitest + React Testing Library test suite
```

## Expected Backend REST API Contract

The frontend is mapped to the `dash_backend` Spring Boot REST API configured via `VITE_API_BASE_URL` (defaults to `http://localhost:8080`):

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | Retrieve all tasks (supports optional `status`, `priority`, and `search` query params) |
| `GET` | `/api/tasks/stats` | Retrieve aggregated dashboard statistics (`TaskStatsResponse`) |
| `GET` | `/api/tasks/{id}` | Retrieve a single task by ID |
| `POST` | `/api/tasks` | Create a new task (`TaskRequest`) |
| `PUT` | `/api/tasks/{id}` | Update an existing task (`TaskRequest`) |
| `PATCH` | `/api/tasks/{id}/status` | Update task status (`{ "status": "PENDING \| IN_PROGRESS \| COMPLETED" }`) |
| `DELETE` | `/api/tasks/{id}` | Delete a task (`204 No Content`) |

Example `TaskResponse` JSON payload:

```json
{
  "id": 1,
  "title": "Configure CI pipeline",
  "description": "Add automated test and build workflow.",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "dueDate": "2026-12-31",
  "createdAt": "2026-12-20T10:00:00",
  "updatedAt": "2026-12-22T14:30:00"
}
```

Example `TaskStatsResponse` JSON payload (`GET /api/tasks/stats`):

```json
{
  "totalTasks": 10,
  "pendingTasks": 3,
  "inProgressTasks": 2,
  "completedTasks": 5,
  "overdueTasks": 1,
  "highPriorityTasks": 4,
  "mediumPriorityTasks": 4,
  "lowPriorityTasks": 2,
  "completionRate": 50.0
}
```

Validation rules match `TaskRequest`: `title` is required (max `150` chars), `description` is optional (max `2000` chars). Backend `validationErrors` maps from `ErrorResponse` are parsed and displayed directly in error banners and forms.

> `dash_backend` enables CORS by default for `http://localhost:3000` (Docker Nginx) and `http://localhost:5173` (Vite dev server).

## Local Development Setup

### Prerequisites

- **Node.js** 20+ (tested on v22)
- **npm** 10+

### Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the backend API URL (optional — defaults to `http://localhost:8080`):

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local`:

   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `5173` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally on port `4173` |
| `npm test` | Run frontend unit and component tests once |
| `npm run test:watch` | Run Vitest in watch mode |

## Docker Instructions

The repository includes a multi-stage `Dockerfile` that builds the Vite bundle with Node 22 Alpine and serves it using Nginx 1.27 Alpine with SPA routing fallback, gzip compression, security headers, and a `/healthz` endpoint.

### Build the Docker Image

Use the default backend URL (`http://localhost:8080`):

```bash
docker build -t taskflow-frontend:latest .
```

Or specify a custom backend API URL at build time:

```bash
docker build \
  --build-arg VITE_API_BASE_URL=https://api.example.com \
  -t taskflow-frontend:latest .
```

> Note: Vite inlines `VITE_*` environment variables at build time, so pass `VITE_API_BASE_URL` via `--build-arg` when building the image.

### Run the Container

```bash
docker run -d \
  --name taskflow-frontend \
  -p 3000:80 \
  taskflow-frontend:latest
```

Access the application at `http://localhost:3000`.

Check container health:

```bash
curl http://localhost:3000/healthz
```

Stop and remove the container:

```bash
docker stop taskflow-frontend && docker rm taskflow-frontend
```
