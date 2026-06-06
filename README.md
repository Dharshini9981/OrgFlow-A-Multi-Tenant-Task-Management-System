# OrgFlow

A multi-tenant task management system with real-time updates, role-based access control, and a smart priority engine.

Built as part of the CDI Internship 2026 submission.

---
## 🔗 Live Demo
https://org-flow-a-multi-tenant-task-manage.vercel.app/

## ⚙️ API Base URL
https://orgflow-a-multi-tenant-task-management-system-production.up.railway.app/


## Features

- **Multi-tenant architecture** — organisations are fully isolated; no data leakage between orgs
- **JWT authentication** — secure login and registration
- **Role-based access control** — Admins manage everything; Members manage only their own tasks
- **Smart Priority Inbox** — keyword engine auto-assigns High/Medium/Low priority on task creation
- **Today's Focus** — surfaces your top 3 high-priority incomplete tasks
- **Kanban Board** — drag and drop tasks across To Do / In Progress / Done
- **Real-time updates** — Socket.IO broadcasts task changes across all connected clients instantly
- **Audit Log** — full history of every task action, admin-only

---

## Tech Stack

| Layer     | Technology                                 |
| --------- | ------------------------------------------ |
| Frontend  | React 18, Vite, Tailwind CSS, React Router |
| Backend   | Node.js, Express, Socket.IO                |
| Database  | PostgreSQL 15                              |
| Auth      | JWT, bcryptjs                              |
| Real-time | Socket.IO                                  |
| DevOps    | Docker, docker-compose, nginx              |

---

## Getting Started

### Option 1 — Docker (recommended)

```bash
git clone https://github.com/yourusername/orgflow.git
cd orgflow
docker-compose up --build
```

Open `http://localhost` in your browser.

### Option 2 — Local Development

**Prerequisites:** Node.js 18+, PostgreSQL 15

**1. Clone the repo**

```bash
git clone https://github.com/yourusername/orgflow.git
cd orgflow
```

**2. Set up the database**

```bash
psql -U postgres -c "CREATE DATABASE orgflow;"
psql -U postgres -d orgflow -f server/src/db/schema.sql
```

**3. Configure environment**

```bash
cp server/.env.example server/.env
# Fill in your values
```

**4. Start the backend**

```bash
cd server
npm install
npm run dev
```

**5. Start the frontend**

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:3000`

---

## Environment Variables

See `.env.example` for all required variables.

---

## API Routes

| Method | Route                 | Auth   | Description                 |
| ------ | --------------------- | ------ | --------------------------- |
| POST   | `/api/auth/register`  | Public | Create org + admin user     |
| POST   | `/api/auth/login`     | Public | Login, returns JWT          |
| GET    | `/api/tasks`          | JWT    | Get tasks (role-aware)      |
| POST   | `/api/tasks`          | JWT    | Create task + auto-priority |
| PUT    | `/api/tasks/:id`      | JWT    | Update task                 |
| DELETE | `/api/tasks/:id`      | JWT    | Delete task                 |
| GET    | `/api/tasks/focus`    | JWT    | Today's top 3 high-priority |
| GET    | `/api/tasks/audit`    | Admin  | Full audit log              |
| GET    | `/api/users`          | Admin  | List org members            |
| PUT    | `/api/users/:id/role` | Admin  | Promote or demote           |
| POST   | `/api/users/invite`   | Admin  | Add new member              |

---

## Project Structure

```
orgflow/
├── docker-compose.yml
├── server/
│   ├── index.js
│   └── src/
│       ├── config/       # DB + Passport
│       ├── middleware/   # auth + RBAC
│       ├── routes/
│       ├── controllers/
│       ├── services/     # priority + audit
│       └── db/           # schema + seed
└── client/
    └── src/
        ├── api/          # Axios instance
        ├── context/      # AuthContext
        ├── pages/
        ├── components/
        └── hooks/        # useSocket
```
