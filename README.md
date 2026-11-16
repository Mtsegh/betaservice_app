# Betaservice Marketplace

Betaservice is a local service marketplace — customers discover and connect with
service providers in their area. It ships as two independent projects in one
repository:

- **Backend** — Django 6.0 REST API (Python 3.14, managed with **uv**).
- **Frontend** — Vite + React 19 + TypeScript, Tailwind v4 + daisyUI.

## 🚀 Quick start

### Backend

```bash
cd backend

# Install dependencies
uv sync

# Copy env template and fill in values
cp .env.example .env

# Seed geo data (Nigeria states / LGAs / towns)
uv run python manage.py seed_states

# Run the server (http://127.0.0.1:8000)
uv run python manage.py runserver
```

API prefix is `/api/`. Auth uses dj-rest-auth + SimpleJWT with HttpOnly cookies
(access/refresh) plus CSRF — not bearer tokens.

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env template
cp .env.example .env   # VITE_API_BASE_URL defaults to /api

# Run dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build
```

## 📦 Tech stack

| Layer | Tech |
|-------|------|
| Backend | Django 6.0, Django REST Framework, dj-rest-auth, SimpleJWT |
| Frontend | React 19, TypeScript, Vite, Tailwind v4, daisyUI |
| Python deps | managed with `uv` (`pyproject.toml`, `uv.lock`) |
| Node deps | npm (`package.json`, `package-lock.json`) |
| Auth | HttpOnly JWT cookies + CSRF |

## 🗂 Project structure

```
betaservice_app/
├── backend/           # Django REST API
├── frontend/          # React + Vite frontend
├── docs/archive/      # Legacy docs moved aside
├── README.md          # this file
├── AGENTS.md          # agent / contributor guidelines
└── .gitignore         # root ignore file
```

## 🤝 Contributing

Betaservice is open source and contributions are welcome. See `AGENTS.md` for
coding, testing, and security conventions. Legacy design documents live under
`docs/archive/`.

## 🔒 Security

Never commit `.env` files or real credentials. `backend/.env.example` is the
only environment template tracked in git. Old `backend/README.md` contained
plaintext dev credentials and has been removed — do not commit it.

## 📄 License

This project is open source and licensed under the [MIT License](LICENSE).
