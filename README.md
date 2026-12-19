# ScholarTrack

A student task and deadline tracker built with the MERN stack. Students add coursework with a due date and priority, see what is overdue or due soon, and tick tasks off as they finish them.

## Live Demo

- **Live Website:** https://scholartrack-frontend-bnet.onrender.com
- **Backend:** https://scholartrack-backend-bbua.onrender.com
- **GitHub Repository:** https://github.com/Snehashree1708/scholartrack

## Problem it solves

Deadlines from several courses end up scattered across emails, notes and memory. ScholarTrack puts them in one list, sorted by urgency, so a student can see at a glance what needs attention today.

## Features

- Add, edit and delete tasks (title, course, due date, priority, notes)
- Tasks grouped automatically: Overdue, Due today, Next 7 days, Later
- Mark tasks complete or reopen them; separate Completed view
- Search by title, course or notes, and filter by priority
- Validation on both sides: the form checks input first, and the API re-checks every request
- Clear error messages, including when the server or database is unreachable
- Sample tasks are seeded on first run so the app is not empty
- Responsive layout, keyboard accessible

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express |
| Frontend | React 18, Vite |

## Architecture

```
scholartrack/
├── backend/
│   ├── server.js              Express app, middleware, startup
│   ├── db.js                  MongoDB connection
│   ├── models/Task.js         Mongoose schema and validation rules
│   ├── controllers/           Request handlers (create, list, update, toggle, delete)
│   ├── routes/taskRoutes.js   URL to handler mapping
│   ├── middleware/            asyncHandler, errorHandler
│   └── tests/api.test.js      End-to-end API tests
└── frontend/
    └── src/
        ├── api.js             All fetch calls
        ├── utils.js           Date helpers and form validation
        ├── App.jsx            State, filters, layout
        └── components/        TaskForm, TaskRow
```

Request flow: React component → `api.js` → Express route → controller → Mongoose model → MongoDB, and back as JSON. Any error thrown in a controller is caught by `asyncHandler` and turned into a JSON response by `errorHandler`.

### API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/today` | Server date (used to decide what is overdue) |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| PATCH | `/api/tasks/:id/toggle-complete` | Flip completed on or off |
| DELETE | `/api/tasks/:id` | Delete a task |

Errors use `{ "message": "...", "errors": ["..."] }` with status 400 (validation), 404 (not found) or 500.

## Setup and installation

You need Node.js 18+ and either a local MongoDB or a free MongoDB Atlas cluster.

```bash
git clone <your-repo-url>
cd scholartrack

# Backend
cd backend
npm install
cp .env.example .env     # then edit MONGO_URI

# Frontend
cd ../frontend
npm install
```

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd backend
npm run dev

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

Open http://localhost:5173. In development Vite forwards `/api` calls to port 5000, so no extra CORS setup is needed.

## Testing

With the backend running:

```bash
cd backend
npm test
```

The tests cover creating, listing, updating, toggling and deleting tasks, validation failures (missing title, wrong date format, invalid priority) and 404s for unknown ids. Manual checks done in the browser are listed in `docs/TEST_CHECKLIST.md`.

## Known limitations

- No user accounts: everyone who opens the app shares one task list
- Due dates are plain dates with no time of day or reminders
- "Today" comes from the server clock (UTC), so around midnight a user in another time zone may see a task flip to overdue a few hours early or late
- Deleting asks for confirmation but cannot be undone
- No pagination; fine for a personal list, not for thousands of tasks

## Screenshots

### Dashboard
![ScholarTrack Dashboard](screenshots/dashboard.png)

### Completed Tasks
![Completed Tasks](screenshots/completed-tasks.png)

### Add Task
![Add Task Form](screenshots/add-task.png)

## AI Development Tool: Code0

Code0 was not used during the development of ScholarTrack.

For details about the development approach, testing and deployment, see [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).
