# Mini Enterprise Collaboration App — Phase 1

A role-based task management system built with FastAPI + React.

---

## 🐛 Bugs Fixed in This Version

### Backend
| File | Bug | Fix |
|------|-----|-----|
| `main.py` | Used `from ..database import` (relative import — crashes when run directly) | Changed to `from database import` (flat import) |
| `main.py` | `app.include_router(auth)` — passed the module, not the router | Changed to `from routers.auth import router as auth_router` then `app.include_router(auth_router)` |
| `main.py` | Same bug for users and tasks routers | Fixed same way |

### Frontend
| File | Bug | Fix |
|------|-----|-----|
| `src/App.jsx` | File was **completely empty** — caused blank white screen | Removed empty App.jsx; `App.js` already had the correct full code |
| `src/index.css` | `@tailwind` directives were commented out — all Tailwind classes stopped working | Uncommented `@tailwind base/components/utilities` |

---

## 🚀 How to Run

### Backend
```bash
cd backend/app
pip install -r requirements.txt
uvicorn main:app --reload
```
→ API runs at: http://localhost:8000  
→ Swagger docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm start
```
→ App runs at: http://localhost:3000

> **Note:** If you get a Tailwind/PostCSS error on first run:
> ```bash
> npm install -D tailwindcss@3.4.1 postcss autoprefixer
> npx tailwindcss init -p
> npm start
> ```

---

## 👤 User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full access — all tasks, all users, create/edit/delete/assign |
| **Manager** | Create tasks, assign tasks, edit/delete their own tasks |
| **Employee** | View only their assigned tasks, update task status |

---

## 📁 Project Structure

```
Mini Enterprise - phase1/
├── backend/
│   └── app/
│       ├── main.py          ← FastAPI entry point (FIXED)
│       ├── database.py      ← DB connection + session
│       ├── models.py        ← SQLAlchemy table definitions
│       ├── schemas.py       ← Pydantic request/response shapes
│       ├── auth.py          ← Password hashing + JWT
│       ├── dependencies.py  ← Route guards (require_admin etc.)
│       ├── .env             ← Environment variables
│       ├── requirements.txt
│       └── routers/
│           ├── auth.py      ← /auth/register, /auth/login, /auth/me
│           ├── users.py     ← /users/, /users/{id}
│           └── tasks.py     ← /tasks/ CRUD + assign
│
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── App.js               ← Routes (FIXED — was empty)
        ├── index.js             ← React entry point
        ├── index.css            ← Tailwind + custom classes (FIXED)
        ├── reportWebVitals.js
        ├── api/
        │   └── axios.js         ← Axios instance with JWT interceptor
        ├── context/
        │   └── AuthContext.jsx  ← Global auth state
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   ├── Sidebar.jsx
        │   └── Layout.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── CreateTask.jsx
            └── EditTask.jsx
```
