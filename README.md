# API Testing & Automation Dashboard

A web app to send API requests, measure response time, validate JSON against a schema, and run simple pass/fail rules with charts.

## Quick start (dev — recommended)

1. Install **Python 3.11+** and **Node.js 20+**.
2. From the project root in PowerShell:

```powershell
.\scripts\setup-dev.ps1
.\scripts\start-dev.ps1
```

3. Open **http://localhost:5173** (UI). API: **http://localhost:8000** (docs: http://localhost:8000/docs).

### npm SSL error on install?

If you see `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, the project includes `frontend/.npmrc` with `strict-ssl=false` for local dev behind a corporate proxy. Fix your CA trust for production use.

## Quick start (Docker) — optional

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Copy `.env.example` to `.env` if you want custom settings (optional).
3. From this folder, run:

```bash
docker compose up --build
```

4. Open **http://localhost:5173** in your browser.
5. The API runs at **http://localhost:8000** (docs: http://localhost:8000/docs).

Stop with `Ctrl+C`, then `docker compose down`.

## Manual run (without scripts)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Tests

| Layer | Command |
|-------|---------|
| Backend | `cd backend && pytest -v` |
| Frontend | `cd frontend && npm run test` |
| E2E | `cd e2e && npm install && npx playwright test` |

## AI workflow (local only)

Files under `.ai/` (rules, phases, memory, tracker) stay on your machine and are **not** pushed to GitHub. See `.ai/README.md` if you use Cursor or other AI tools on this project.

## What you can do

- Pick GET, POST, PUT, or DELETE and call any public API URL
- Add headers and a JSON body
- See status code, response time (ms), and formatted response
- Optional JSON Schema check on the response
- Assertion rules (status, speed, body text, JSON path)
- Charts for recent runs (stored in your browser)
