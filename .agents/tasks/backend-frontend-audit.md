# Backend ↔ Frontend Compatibility Audit
**Project:** LogicEMB  
**Date:** 2025  
**Scope:** `server/` Python backend vs `app/`, `lib/`, `components/` Next.js frontend

---

## Summary Answer

**The Python backend and the Next.js frontend are completely disconnected. Zero API calls are wired up.** The frontend makes no HTTP requests to the backend whatsoever — every piece of data is either hardcoded in TypeScript files or stored/read from `localStorage`. The backend is a well-structured FastAPI application, but it is currently dead code from the frontend's perspective.

---

## 1. Backend Endpoints Inventory

The backend is built on **FastAPI** using `APIRouter` instances. Each `server/*.py` file is a router module. The parent `app` Python package (at `app/core/`, `app/db/`, `app/schemas/`, `app/services/`, `app/models/`) is **imported by every router but does not exist on disk** — no `requirements.txt`, no `main.py`, no `app/` Python package folder exists in the repository. The backend cannot even be imported as-is.

### Framework and app setup (`server/__init__.py`)
- File exists but is **empty** — no `FastAPI()` app instantiation, no `include_router()` calls, no CORS middleware, no URL prefixes defined here.
- There is no `main.py` anywhere in the repository.
- **Route prefixes are unknown** because the router registration code doesn't exist.

### Auth (`server/auth.py`)
| Method | Path (relative) | Auth | Request Body | Response |
|--------|----------------|------|--------------|----------|
| POST | `/login` | None | `LoginRequest` (email, password) | `CommonResponse` → `{ success, message, data: { access_token, token_type: "bearer", user: { id, full_name, email } } }` |

### Users (`server/users.py`)
| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| POST | `/validate` | None | `UserCreate` (full_name, email, password) | `CommonResponse` → `{ data: { full_name, email } }` |
| POST | `/register` | None | `UserCreate` | `CommonResponse` → `{ data: { full_name, email } }` |
| GET | `/profile` | Bearer JWT (`get_current_user`) | — | `CommonResponse` → `{ data: { id, full_name, email } }` |

### Courses (`server/course.py`)
| Method | Path | Auth | Params/Body | Response |
|--------|------|------|-------------|----------|
| GET | `/` | None | `skip`, `limit` query params | `list[CourseResponse]` |
| GET | `/{course_id}` | None | — | `CourseResponse` (404 if not published) |
| POST | `/` | Bearer JWT | `CourseCreate` | `CourseResponse` (201) |
| PUT | `/{course_id}` | Bearer JWT | `CourseUpdate` | `CourseResponse` |
| DELETE | `/{course_id}` | Bearer JWT | — | `{ success, message, data: null }` |

### Chapters (`server/chapter.py`)
| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| GET | `/courses/{course_id}/chapters/` | None | — | `list[ChapterResponse]` |
| GET | `/chapters/{chapter_id}` | None | — | `ChapterResponse` |
| POST | `/courses/{course_id}/chapters/` | Bearer JWT | `ChapterCreate` | `ChapterResponse` (201) |
| PUT | `/chapters/{chapter_id}` | Bearer JWT | `ChapterUpdate` | `ChapterResponse` |
| DELETE | `/chapters/{chapter_id}` | Bearer JWT | — | `{ success, message, data: null }` |

### Lessons (`server/lesson.py`)
| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| GET | `/chapters/{chapter_id}/lessons/` | None | — | `list[LessonResponse]` |
| GET | `/lessons/{lesson_id}` | None | — | `LessonResponse` |
| POST | `/chapters/{chapter_id}/lessons/` | Bearer JWT | `LessonCreate` | `LessonResponse` (201) |
| PUT | `/lessons/{lesson_id}` | Bearer JWT | `LessonUpdate` | `LessonResponse` |
| DELETE | `/lessons/{lesson_id}` | Bearer JWT | — | `{ success, message, data: null }` |

### Articles (`server/article.py`)
| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| GET | `/` | None | `skip`, `limit` | `list[ArticleResponse]` |
| GET | `/{article_id}` | None | — | `ArticleResponse` (published only) |
| POST | `/` | Bearer JWT | `ArticleCreate` | `ArticleResponse` (201) |
| PUT | `/{article_id}` | Bearer JWT | `ArticleUpdate` | `ArticleResponse` |
| GET | `/{article_id}/versions` | Bearer JWT | — | `list[ArticleVersionResponse]` |
| GET | `/{article_id}/versions/{version_number}` | Bearer JWT | — | `ArticleVersionResponse` |
| DELETE | `/{article_id}` | Bearer JWT | — | 204 No Content |

### Categories (`server/categories.py`)
| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| GET | `/` | None | `skip`, `limit` | `list[CategoryResponse]` |
| GET | `/{category_id}` | None | — | `CategoryResponse` |
| POST | `/` | Admin JWT (`get_admin_user`) | `CategoryCreate` | `CategoryResponse` (201) |
| PUT | `/{category_id}` | Admin JWT | `CategoryUpdate` | `CategoryResponse` |
| DELETE | `/{category_id}` | Admin JWT | — | `CategoryResponse` (soft delete) |

### Health (`server/health.py`)
| Method | Path | Auth | Response |
|--------|------|------|----------|
| GET | `/health` | None | `{ success, message, data: { status: "running" } }` |

**Total backend endpoints: 26**

---

## 2. Frontend API Usage

### No HTTP calls exist anywhere in the frontend

A thorough search of all TypeScript/TSX files in `app/`, `lib/`, and `components/` for `fetch(`, `axios.`, `.get(`, `.post(`, `.put(`, `.delete(`, `NEXT_PUBLIC_API`, `baseURL`, `api_url`, and `http` returned **zero matches** (excluding `node_modules`).

There is also **no `.env` or `.env.local` file** in the repository — no `NEXT_PUBLIC_API_URL` or similar environment variable has been defined.

### How the frontend actually works

**Public pages (courses, tutorials, articles):**  
Data is hardcoded in static TypeScript files:
- `lib/courses-data.ts` — 6 `DetailedCourse` objects with full syllabus, hardcoded (line 32–end)
- `lib/tutorials-data.ts` — tutorial objects, hardcoded
- `lib/constants.ts` — article cards, topic lists, navigation, all static

Pages like `app/courses/[id]/page.tsx` (line 31) and `app/tutorials/[slug]/page.tsx` (line 29) do `ALL_COURSES.find(...)` on these static arrays — no network request.

**Admin panel (`app/admin/`):**  
Uses `lib/admin/data-manager.ts` — a full CRUD layer backed entirely by **`localStorage`**:
- `getCourses()`, `saveCourse()`, `deleteCourse()` — all read/write `localStorage` key `logicemb_courses`
- `getTutorials()`, `getUsers()`, `getProjects()` — same pattern
- On first load, `initializeStorage()` seeds `localStorage` from the same hardcoded static data

**Auth — admin panel (`app/admin/login/page.tsx`, lines 17–21, 34–42):**  
Hardcoded credentials (`admin` / `admin123`), sets `localStorage.getItem('admin_logged_in')` flag on success. No network request.

**Auth — public login/signup (`app/login/page.tsx`, `app/signup/page.tsx`):**  
Both forms have `handleSubmit` handlers that do only `console.log(...)` — no fetch call, no backend integration.

---

## 3. Cross-Reference: Does a Frontend Call Match a Backend Endpoint?

| Backend Endpoint | Frontend Call | Match? |
|-----------------|---------------|--------|
| POST `/login` | None — login form does `console.log()` only | ❌ Not connected |
| POST `/register` | None — signup form does `console.log()` only | ❌ Not connected |
| POST `/validate` | None | ❌ Not used |
| GET `/profile` | None | ❌ Not used |
| GET `/` (courses list) | None — uses `ALL_COURSES` static array | ❌ Not connected |
| GET `/{course_id}` | None — uses `ALL_COURSES.find()` | ❌ Not connected |
| POST `/` (create course) | None — admin uses `localStorage` | ❌ Not connected |
| PUT `/{course_id}` | None — admin uses `localStorage` | ❌ Not connected |
| DELETE `/{course_id}` | None — admin uses `localStorage` | ❌ Not connected |
| All chapter endpoints (5) | None | ❌ Not connected |
| All lesson endpoints (5) | None | ❌ Not connected |
| All article endpoints (7) | None — articles are hardcoded | ❌ Not connected |
| All category endpoints (5) | None | ❌ Not connected |
| GET `/health` | None | ❌ Not connected |

**Result: 0 out of 26 backend endpoints are called by the frontend.**

---

## 4. Backend Endpoints With No Frontend Consumer

Every single backend endpoint. All 26.

---

## 5. Identified Mismatches

### 5.1 Authentication strategy mismatch
- **Backend** uses **JWT Bearer tokens** (`Authorization: Bearer <token>`), issued from `POST /login`, verified via `get_current_user` dependency (`app/core/dependencies`).
- **Frontend** uses **`localStorage` flag** (`admin_logged_in`) with hardcoded credentials. The public login/signup forms make no network requests and store nothing.
- There is no token storage, no `Authorization` header sent on any request, no cookie handling — none of this infrastructure exists on the frontend.

### 5.2 Data model mismatch (IDs)
- Backend course IDs are **integers** (`course_id: int` — `server/course.py` line 24).
- Frontend course IDs are **strings** (`id: 'cc-01'`, `id: 'cc-02'` — `lib/courses-data.ts` lines 36, 90, etc.).
- Backend article IDs are integers; frontend articles use string IDs like `'art-01'`.
- If the frontend ever connected, all ID lookups would fail silently.

### 5.3 Course data shape mismatch
- Backend `CourseResponse` schema (from `app/schemas/course`) is unknown (file doesn't exist on disk), but based on the model the backend would return fields like `instructor_id`, `is_published`, `created_at`.
- Frontend `DetailedCourse` interface (`lib/courses-data.ts` lines 2–28) has fields like `slug`, `badge`, `badgeColor`, `bannerGradient`, `bannerTitle`, `bannerAccent`, `whatYouWillLearn`, `syllabus` — none of which are fields a standard FastAPI SQLAlchemy model would return.
- These two shapes are fundamentally incompatible without a transformation layer.

### 5.4 Article version feature has no frontend equivalent
- Backend has `GET /{article_id}/versions` and `GET /{article_id}/versions/{version_number}` — a versioning system.
- The frontend has no concept of article versions; articles are plain hardcoded objects.

### 5.5 Categories system unused
- Backend has a full categories CRUD with admin-only write access.
- Frontend uses hardcoded string category fields directly on courses/tutorials. No category fetch, no category ID references.

### 5.6 CORS configuration unknown / missing
- `server/__init__.py` is empty — no `CORSMiddleware` is configured.
- No `main.py` exists to register it elsewhere.
- If the frontend did make API calls, same-origin policy would block them in the browser.

### 5.7 Backend `app` Python package is missing
- Every backend module imports from `app.core`, `app.db`, `app.schemas`, `app.services`, `app.models`.
- None of these packages exist in the repository (`dependencies.py`, `jwt.py`, `response.py`, `common.py`, session, models, services — all absent).
- The backend **cannot be run** in its current state; it would fail on import with `ModuleNotFoundError`.

### 5.8 No `main.py` or router registration
- There is no entry point file that calls `app.include_router(...)` for any of the routers.
- Route prefixes (e.g. `/api/v1/users`, `/api/v1/courses`) are entirely unknown.
- The health check at `server/health.py` registers `GET /health` but it's never mounted anywhere.

### 5.9 Admin panel auth
- Backend has no admin-specific login endpoint. The user router's `/profile` returns any authenticated user.
- Backend uses `get_admin_user` dependency for category mutations — but this dependency's implementation is in the missing `app/core/dependencies` package.
- Frontend admin panel uses a local `admin/admin123` credential with no server-side verification.

---

## 6. App Setup (`__init__.py`)

`server/__init__.py` is empty (confirmed: file is blank). The backend has no discoverable:
- FastAPI application instance
- CORS configuration
- URL prefixes
- Middleware
- Router registrations

The backend exists as a collection of router definitions with no entry point.

---

## 7. Conclusions

The backend and frontend were built **in parallel without integration**. The backend is architecturally sound (FastAPI, JWT, role-based auth, versioning) but incomplete (missing its own supporting Python package) and entirely unconnected. The frontend is a fully functional static site using hardcoded data and `localStorage`.

---

## 8. Recommended Fixes (Priority Order)

### Critical — backend can't run
1. **Create the missing Python `app/` package** with submodules: `app/core/` (jwt.py, dependencies.py, response.py), `app/db/` (session.py), `app/models/` (user.py, course.py, article.py), `app/schemas/` (auth.py, user.py, course.py, chapter.py, lesson.py, article.py, article_version.py, category.py, common.py), `app/services/` (auth_service.py, user_service.py, course_service.py, chapter_service.py, lesson_service.py, article_service.py, category_service.py).
2. **Create `main.py`** (or `server/main.py`) that instantiates `FastAPI()`, adds `CORSMiddleware` allowing the Next.js dev origin (`http://localhost:3000`), and calls `include_router()` for each router with appropriate prefixes (e.g. `/api/v1/auth`, `/api/v1/users`, `/api/v1/courses`, `/api/v1/articles`, `/api/v1/categories`).
3. **Add `requirements.txt`** listing `fastapi`, `uvicorn`, `sqlalchemy`, `pyjwt`, `passlib`, `python-multipart`, etc.

### High — connect the auth flow
4. **Wire the frontend login form** (`app/login/page.tsx`, `handleSubmit`) to `POST /api/v1/auth/login` using `fetch()`. On success, store the returned `access_token` (use `httpOnly` cookie via a Next.js Route Handler, or `localStorage` as a short-term fix). Remove the `console.log` stub.
5. **Wire the signup form** (`app/signup/page.tsx`) to `POST /api/v1/users/register`. The backend expects `full_name`, but the frontend form field is named `name` — rename the field or map it.
6. **Create an API client module** in `lib/api-client.ts` with a base URL read from `process.env.NEXT_PUBLIC_API_URL` and an interceptor that attaches the Bearer token to protected requests.

### High — replace static data with real API calls
7. **Replace `lib/courses-data.ts` static array** usage in `app/courses/page.tsx` and `app/courses/[id]/page.tsx` with `fetch('/api/v1/courses')` and `fetch('/api/v1/courses/{id}')`. Adapt the response shape — backend returns integer IDs and won't have `bannerGradient`/`syllabus`; either extend the backend schema or store those fields in a separate client-side mapping.
8. **Replace `lib/tutorials-data.ts`** with calls to the articles API (`GET /api/v1/articles`). Align field names (backend has `is_published`, `author_id`; frontend expects `author`, `readTime`, `tags`).
9. **Replace `lib/admin/data-manager.ts`** `localStorage` CRUD with real API calls to the backend's course/article/category endpoints. The admin JWT auth needs to be integrated first (see step 4–6).

### Medium — data model alignment
10. **Align course IDs to integers** or switch the backend to use slugs. The mismatch between `'cc-01'` (frontend) and `int` (backend) will cause lookup failures.
11. **Add missing `DetailedCourse` fields to the backend schema** or create a separate `CourseDetailResponse` schema that includes `syllabus` (modules/lessons via the chapters/lessons endpoints), `whatYouWillLearn`, `badge`, and display metadata.
12. **Decide on the article `readTime` field** — the backend schema doesn't include it; it needs to be added as a computed or stored field.

### Low — admin panel
13. **Replace hardcoded admin credentials** (`admin/admin123` in `app/admin/login/page.tsx` line 18) with a call to `POST /api/v1/auth/login`. Verify the returned user has an admin role before allowing access.
14. **Connect the admin user list** (`app/admin/users/page.tsx`) to `GET /api/v1/users` (this endpoint doesn't exist yet — needs to be added to `server/users.py`).
