# Backend–Frontend Integration Summary

## What Was Integrated

The FastAPI Python backend (running at `http://localhost:8000`) is now wired into the Next.js 14 frontend wherever the backend exposes a working endpoint.

### Infrastructure Added
- **`lib/api.ts`** — central API client with `apiFetch` helper (handles base URL, auth headers via `localStorage` token, JSON parsing, and error normalisation).
- **`lib/auth-context.tsx`** — React context that wraps `/api/auth/login`, `/api/auth/register`, and `/api/auth/logout`; stores the JWT token and current user in `localStorage` and exposes `login`, `signup`, `logout`, and `user` to the whole app.
- **`app/layout.tsx`** — wrapped with `AuthProvider` so every page can read auth state.

### Pages & Components Now Calling the Backend
| Area | Endpoint(s) Used |
|---|---|
| Login page | `POST /api/auth/login` |
| Signup page | `POST /api/auth/register` |
| Forgot/Reset password | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| Courses listing | `GET /api/courses` |
| Course detail | `GET /api/courses/{id}` |
| Tutorials listing | `GET /api/tutorials` (with pagination & search) |
| Tutorial detail | `GET /api/tutorials/{slug}` |
| Admin – Courses | `GET /api/courses`, `DELETE /api/courses/{id}` |
| Admin – Course add/edit | `POST /api/courses`, `PUT /api/courses/{id}` |
| Admin – Analytics | `GET /api/analytics/summary` |
| Admin – Settings | `GET /api/settings`, `PUT /api/settings` |
| Contact / Newsletter | `POST /api/contact`, `POST /api/newsletter` |

---

## What Is Still on localStorage (Not Yet Wired)

The backend does **not yet expose** endpoints for the following resources, so the admin panel continues to read/write from browser `localStorage` as a temporary store:

| Resource | Admin Pages Affected |
|---|---|
| **Tutorials** (CRUD) | `/admin/tutorials`, `/admin/tutorials/add`, `/admin/tutorials/[id]/edit` |
| **Projects** (CRUD) | `/admin/projects`, `/admin/projects/add`, `/admin/projects/[id]/edit` |
| **Users** (list & detail) | `/admin/users`, `/admin/users/[id]` |

---

## Next Steps

### For the Backend Developer
1. **Add Tutorial CRUD endpoints** — `GET/POST /api/tutorials`, `GET/PUT/DELETE /api/tutorials/{id}` — so the admin panel can drop localStorage.
2. **Add Project CRUD endpoints** — same pattern as tutorials.
3. **Add User management endpoints** — `GET /api/users`, `GET/PUT/DELETE /api/users/{id}`.
4. **Category name lookup** — courses currently store a `category_id` integer; expose `GET /api/categories` (or embed category name in course response) so the UI can display human-readable category names instead of raw IDs.

### For Deployment
5. Set `NEXT_PUBLIC_API_URL` in `.env.production` (or the hosting platform) to the production backend URL before deploying the frontend.
6. Configure CORS on the FastAPI backend to allow the production frontend origin.
7. The backend needs its own hosting (e.g. Railway, Render, or a VPS) with the `.env` values from `server/.env.example` populated.

### Frontend – Articles Page
8. The `/articles` route is not yet built. Once the backend exposes `GET /api/articles`, wire it the same way as tutorials (listing page + detail page with slug-based routing).
