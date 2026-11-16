# AGENTS.md — Betaservice Marketplace

Service marketplace: customers find local service providers. Single git repo at
the root (`backend/` + `frontend/` together). Always run commands from the
relevant subdir unless a command targets the whole repo.

## Repo layout

- `backend/` — Django 6.0 REST API (Python 3.14, managed with **uv**).
- `frontend/` — Vite + React 19 + TypeScript, Tailwind v4 + daisyUI.
- `docs/archive/` — legacy docs moved aside (old READMEs, design rules, test
  guidelines). Not part of the active dev workflow.
- `.gitignore` — Python/Django + Node/Vite + IDE/OS ignores at the root.

## Backend (`backend/`)

- Settings: `config/settings.py`. DB is SQLite (`db.sqlite3`).
- Run management commands: `uv run python manage.py <cmd>` (or use `.venv`).
- Custom user model `accounts.User`: email is `USERNAME_FIELD`, **no username
  field**. Signup requires `email`, `first_name`, `last_name`, `password1`,
  `password2`.
- Installed apps: `accounts`, `profiles`, `providers`, `reviews`, `services`,
  `orders`, `payments`. Only `accounts`, `profiles`, `reviews`, `providers`,
  `services` are routed in `config/urls.py`; `orders`/`payments` URLs are
  commented out and not wired.
- API prefix `/api/`. Auth is dj-rest-auth + SimpleJWT with JWTs in **HttpOnly
  cookies** (`access`/`refresh`) plus CSRF — not bearer-token auth. Default DRF
  permission is `IsAuthenticated`; public-only endpoints opt into `AllowAny`
  (e.g. service list).
- CORS/CSRF trusted origin is locked to `http://localhost:5173`.
- Seed states/LGAs/towns (Nigeria, via `geo_ng`):
  `uv run python manage.py seed_states`.
- Lockfiles `uv.lock` and `package-lock.json` are committed for reproducible
  installs.

## Backend tests

Tests are Django `TestCase` classes in each app's `tests.py`. Run:
`uv run python manage.py test` (single app: append the app label).

Conventions (adapted from the retired `backend/agents.md`):

- Unit tests: isolated logic, models, utilities, serializers, forms.
- Integration tests: interactions between Django layers (views, forms, models,
  serializers).
- Keep most tests next to the app they cover in `tests.py`; shared/cross-app
  coverage belongs in `test/`.
- Test naming: `test_<unit>_<condition>_<expected>`; classes `Test<Subject><Behavior>`.
- Use Arrange / Act / Assert (AAA). Use factories (`factory_boy`) over heavy
  fixtures.
- Markers: `manual`, `integration`, `slow`, `flaky` — see `pyproject.toml`
  `[tool.pytest.ini_options]`.
- Never commit secrets, API keys, or real PII in tests. Use Faker for PII-like
  data.

**Note:** `pytest`/`pytest-django`/`factory_boy`/coverage are declared in
`pyproject.toml` dev dependencies but may not be installed in `.venv`. If
`uv run pytest` does not work, use `manage.py test` or install the tooling
first.

## Frontend (`frontend/`)

- Commands: `npm run dev`, `npm run build` (`tsc -b && vite build`),
  `npm run lint` (ESLint flat config).
- Import alias `@/` maps to `src/` (defined in `vite.config.ts` and
  `tsconfig.app.json`).
- HTTP goes through the `@/lib/axios` singleton (`api`), never raw axios/fetch.
  Base URL is `import.meta.env.VITE_API_BASE_URL` (default
  `http://127.0.0.1:8000/api`); cookie auth + CSRF; a 401 auto-retries once
  via `/auth/token/refresh/`.
- Structure is feature-based:
  `src/features/<feature>/{api,components,hooks,pages}`. Routes live in
  `src/app/routes/AppRoutes.tsx`. Current backend-routed features cover auth +
  services.

## Product source of truth

`frontend/service_marketplace_design_logic_and_rules.md` (archived at
`docs/archive/`) defines MVP scope, user types, and UI rules. The MVP
prioritizes provider discovery/search over orders or payments.

## Security

- `backend/README.md` previously contained plaintext dev credentials — it has
  been **removed** and must never be reintroduced or committed.
- `.env` files (backend and frontend) are gitignored. Commit only
  `backend/.env.example`. Never copy real secrets into git.
