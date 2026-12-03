# JobTrack — Job Application Tracker

A full-stack job application tracker for organizing companies, applications, interview progress, offers, and notes in one place.

#Live application

Frontend:https://jobtrack-web-57sw.onrender.com

Backend:https://jobtrack-api-rg8k.onrender.com 

**Technology stack**

- **Backend:** Python, Django 5, Django REST Framework, Django ORM
- **Authentication:** JSON Web Tokens (JWT) with SimpleJWT
- **Frontend:** React, Vite, JavaScript, Tailwind CSS
- **Database:** SQLite for local development; PostgreSQL (Neon) for production
- **Deployment target:** Render (Django API and React static site)

---

## Screenshots

### Sign-in screen
![JobTrack sign-in screen](screenshots/login-screen.png)

### Applications dashboard
The dashboard displays application cards, status filters, and application counts.
![JobTrack applications dashboard](screenshots/applications-dashboard.png)

### Companies dashboard
Manage the companies associated with your job applications.
![JobTrack companies dashboard](screenshots/companies-dashboard.png)

### Backend health check
The local health endpoint responds with `{"ok": true}`.
![Django backend health check](screenshots/backend-health-check.png)

### API endpoint index
The API root lists the available authentication and resource endpoints.
![JobTrack API endpoint index](screenshots/api-endpoints.png)

---

## Features

- Register and sign in with email and password
- JWT access and refresh token authentication
- Create, view, update, and delete companies
- Create, view, update, and delete job applications
- Track application statuses:
  - Wishlist
  - Applied
  - Interview
  - Offer
  - Rejected
  - Withdrawn
- Filter applications by status and company
- Search applications and companies
- View application status statistics
- Add and manage notes associated with applications
- Restrict records to the authenticated owner

## Project structure

```text
JobTrack/
├── backend/
│   ├── config/
│   ├── tracker/
│   │   └── migrations/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── pages/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/
│   ├── login-screen.png
│   ├── applications-dashboard.png
│   ├── companies-dashboard.png
│   ├── backend-health-check.png
│   └── api-endpoints.png
├── .gitignore
├── render.yaml
└── README.md
```

## Run locally

### Prerequisites

- Python 3.10 or newer
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd JobTrack
```

### 2. Set up the Django backend

Create and activate a virtual environment from the repository root.

**Windows PowerShell:**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
cd backend
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The backend runs at:

- Health check: http://127.0.0.1:8000/health
- API root: http://127.0.0.1:8000/api/
- Django admin: http://127.0.0.1:8000/admin/

Keep this terminal running.

### 3. Set up the React frontend

Open a **second terminal** from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at http://localhost:5173/.

If your frontend uses a Vite API URL environment variable, create `frontend/.env.local` with the local backend URL expected by `src/api.js` / `src/config.js`. Do not commit local environment files or secrets.

## API overview

The API is served under `/api/`. Authentication endpoints are public; resource endpoints require a valid JWT access token.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register/` | Register a user |
| `POST` | `/api/auth/login/` | Obtain access and refresh tokens |
| `POST` | `/api/auth/refresh/` | Obtain a new access token |
| `GET`, `POST` | `/api/companies/` | List or create companies |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/companies/{id}/` | Manage one company |
| `GET`, `POST` | `/api/applications/` | List or create applications |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/applications/{id}/` | Manage one application |
| `GET` | `/api/applications/stats/` | Application status totals |
| `GET`, `POST` | `/api/notes/` | List or create notes |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/notes/{id}/` | Manage one note |

Supported application list filters include `status`, `company`, `search`, and `ordering`. Notes can be filtered with `application`.

For protected requests, send the access token in this header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Database configuration

Local development uses SQLite by default. The backend settings are configured to read a `DATABASE_URL` environment variable for a hosted database.

For Neon PostgreSQL:

1. Create a PostgreSQL project in Neon.
2. Copy its connection string from the Neon dashboard.
3. Set the connection string as `DATABASE_URL` in the backend environment.
4. Ensure the connection string uses SSL (Neon connection strings commonly include `sslmode=require`).
5. Run Django migrations against the production database:

```bash
python manage.py migrate
```

Never commit the Neon connection string to Git.

## Deployment outline: Neon + Render

This repository is intended for a separate Django API service and React static site. Review the existing `render.yaml` before creating a Render Blueprint; service names, root directories, build commands, and environment variable names must match that file and the application configuration.

### Backend — Django on Render

Configure a Render Web Service with:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `python manage.py migrate && gunicorn config.wsgi:application`
- `DATABASE_URL`: Neon PostgreSQL connection string
- `SECRET_KEY`: a newly generated, private Django secret
- `DEBUG`: `0`
- `ALLOWED_HOSTS`: the backend Render hostname
- `CORS_ORIGINS`: the deployed frontend origin, including `https://`
- `PYTHON_VERSION`: a version supported by the project dependencies

Confirm that the deployment's health check path is `/health` and that the Django URL configuration exposes that route.

### Frontend — React/Vite on Render

Create a Render Static Site with:

- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- `VITE_API_URL`: the deployed backend origin expected by the frontend API helper (for example, `https://YOUR-BACKEND.onrender.com`)

If the React app uses client-side routes, configure a rewrite to serve `/index.html` for application routes. After setting the production API URL, trigger a new frontend deployment.

### After deployment

1. Set the backend CORS origin to the exact deployed frontend origin.
2. Confirm the frontend points to the deployed backend, not `localhost`.
3. Run migrations on the Neon database.
4. Create a production superuser if needed.
5. Test registration, login, company creation, application CRUD, notes, and status statistics on the deployed site.
6. Check Render logs and browser Network/Console output if a request fails.

> Deployment is a configuration guide, not a claim that the project has already been deployed. Verify the actual `render.yaml`, environment variables, and live services before sharing production URLs.

## Tests

Run the backend tests from the `backend` directory:

```bash
python manage.py test
```

## Security and files not to commit

Do not commit:

- `.env`, `.env.*` (except intentionally shared example files)
- Django secret keys, database URLs, passwords, or JWT tokens
- `.venv/` or `venv/`
- `node_modules/`
- SQLite database files such as `db.sqlite3`
- Python cache files or generated build output

Use environment variables for secrets in local and hosted environments.

## License

Add a license file if you intend to publish this project for reuse. Until then, no reuse license is granted by this README.
