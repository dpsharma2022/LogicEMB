# Verification Evidence — Backend Integration (Iteration 1)

**Date:** 2025-01-28  
**Build command:** `npm run build` (from `d:/side-agency/web-dev/logicemb`)  
**Build result:** ✅ Exit code 0, 0 TypeScript errors  
**ESLint warnings:** 1 pre-existing warning in `app/admin/courses/page.tsx` — `react-hooks/exhaustive-deps` for `loadCourses` in the `useEffect` dependency array. This is a warning, not an error, and was already noted in FEAT-003 findings.

---

## Files Verified

### FEAT-001 — API Layer & AuthContext

| File | Status | Notes |
|------|--------|-------|
| `.env.local` | ✅ Exists | `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1` |
| `lib/api-client.ts` | ✅ Correct | Exports `ApiError` class and `apiRequest<T>` function. Injects `Authorization: Bearer` when token is supplied. Throws `ApiError` on non-2xx with parsed error body. |
| `lib/api/auth.ts` | ✅ Correct | Exports `LoginRequest`, `AuthUser`, `LoginData`, `CommonResponse<T>` interfaces and `login()` → `POST /auth/login`. |
| `lib/api/users.ts` | ✅ Correct | Exports `RegisterRequest`, `ProfileData` and `registerUser()` → `POST /users/register`, `getProfile()` → `GET /users/profile`. Imports `CommonResponse` from `@/lib/api/auth`. |
| `lib/api/categories.ts` | ✅ Correct | Exports `CategoryResponse` interface and `getCategories()` → `GET /categories`. |
| `lib/api/articles.ts` | ✅ Correct | Exports `ArticleResponse` interface and `getArticles()` → `GET /articles`, `getArticleById()` → `GET /articles/{id}`. |
| `lib/api/courses.ts` | ✅ Correct | Exports all required interfaces (`CourseResponse`, `ChapterResponse`, `LessonResponse`, `CourseCreate`, `CourseUpdate`) and functions. Calls: `GET /courses`, `GET /courses/{id}`, `POST /courses`, `PUT /courses/{id}`, `DELETE /courses/{id}`, `GET /courses/{courseId}/chapters`, `GET /chapters/{chapterId}/lessons`. |
| `lib/contexts/auth-context.tsx` | ✅ Correct | `'use client'`, `AuthProvider` with localStorage persistence (keys `logicemb_token`, `logicemb_user`), exports `useAuth()` hook. |
| `app/layout.tsx` | ✅ Correct | Wraps `<LayoutContent>` with `<AuthProvider>`. |

### FEAT-002 — Auth Flows & Public Course Pages

| File | Status | Notes |
|------|--------|-------|
| `app/login/page.tsx` | ✅ Correct | Calls `login()`, then `signIn()` from `useAuth()`, redirects to `/`. Shows red error div on failure. All existing JSX preserved. |
| `app/signup/page.tsx` | ✅ Correct | Validates password match, calls `registerUser()` then `login()` for auto-login, maps 409 → "Email already registered". All existing JSX preserved. |
| `app/admin/login/page.tsx` | ✅ Correct | Calls `login()` with `formData.username` as email, stores `admin_logged_in`, `admin_user`, `admin_token` in localStorage. Demo credentials badge removed. Label changed to "Email". Split-panel JSX intact. |
| `app/courses/page.tsx` | ✅ Correct | Fetches from `getCourses()` on mount via `useEffect`. Shows 3 skeleton cards while loading, error message with retry on failure. `mapApiCourse()` converts `CourseResponse` to display shape. Filter/search logic unchanged. |
| `app/courses/[id]/page.tsx` | ✅ Correct | Guards legacy string IDs with `isNaN(Number(params.id))` → `notFound()`. Fetches `getCourseById()` + `getChapters()` in parallel, then `getLessons()` per chapter. Maps to display shape with sensible defaults. 404 from API calls `notFound()`. Loading spinner and error state added. All existing section JSX preserved. |

### FEAT-003 — Admin Courses CRUD

| File | Status | Notes |
|------|--------|-------|
| `lib/api/admin-courses.ts` | ✅ Correct | Thin wrapper; `getAdminToken()` reads `localStorage.getItem('admin_token')`. `adminGetCourses()` calls `getCourses()` (public, no token needed). Create/Update/Delete pass token. |
| `app/admin/courses/page.tsx` | ✅ Correct | Uses `adminGetCourses()` / `adminDeleteCourse()`. `TableColumn` definitions match `CourseResponse` fields (title, category_id, is_published, price). `keyExtractor` uses `String(course.id)`. Bulk delete supported. |
| `app/admin/courses/add/page.tsx` | ✅ Correct | Calls `adminCreateCourse({ title, slug, description, thumbnail_url, price: 0 })`. Frontend-only fields (category, level, banner*, syllabus, etc.) remain in local state but are not sent to API. All form JSX unchanged. |
| `app/admin/courses/[id]/edit/page.tsx` | ✅ Correct | Fetches all courses via `adminGetCourses()`, finds by `numericId`. Sends only `CourseUpdate` fields (title, slug, description, thumbnail_url, is_published). Guards non-numeric `params.id` with `setNotFound(true)`. |
| `app/admin/page.tsx` | ✅ Correct | Tutorials/projects/users from localStorage. Courses count from `adminGetCourses()` with silent fallback to 0 on error. |

---

## Backend Route Verification

Backend routes checked in `server/app/api/routes/` and `server/app/api/router.py`:

| Frontend Call | Backend Route | Registered At | Match |
|---|---|---|---|
| `POST /auth/login` | `auth_router` prefix `/auth` → `/login` | `/api/v1/auth/login` | ✅ |
| `POST /users/register` | `users_router` prefix `/users` → `/register` | `/api/v1/users/register` | ✅ |
| `GET /users/profile` | `users_router` prefix `/users` → `/profile` | `/api/v1/users/profile` | ✅ |
| `GET /courses` | `course_router` prefix `/courses` → `GET /` | `/api/v1/courses/` | ✅ |
| `GET /courses/{id}` | `course_router` → `GET /{course_id}` | `/api/v1/courses/{id}` | ✅ |
| `POST /courses` | `course_router` → `POST /` | `/api/v1/courses/` | ✅ |
| `PUT /courses/{id}` | `course_router` → `PUT /{course_id}` | `/api/v1/courses/{id}` | ✅ |
| `DELETE /courses/{id}` | `course_router` → `DELETE /{course_id}` | `/api/v1/courses/{id}` | ✅ |
| `GET /courses/{id}/chapters` | `chapter_router` (no prefix) → `GET /courses/{course_id}/chapters/` | `/api/v1/courses/{id}/chapters/` | ✅ (trailing slash handled by FastAPI redirect) |
| `GET /chapters/{id}/lessons` | `lesson_router` (no prefix) → `GET /chapters/{chapter_id}/lessons/` | `/api/v1/chapters/{id}/lessons/` | ✅ (trailing slash handled by FastAPI redirect) |
| `GET /categories` | `categories_router` prefix `/categories` → `GET /` | `/api/v1/categories/` | ✅ |
| `GET /articles` | `article_router` prefix `/articles` → `GET /` | `/api/v1/articles/` | ✅ |
| `GET /articles/{id}` | `article_router` → `GET /{article_id}` | `/api/v1/articles/{id}` | ✅ |

---

## Seam Issues Checked

1. **CommonResponse import** — `lib/api/users.ts` correctly imports `CommonResponse` from `@/lib/api/auth` (not redefined). ✅
2. **AuthUser type** — `auth-context.tsx` imports `AuthUser` from `@/lib/api/auth`. ✅
3. **Numeric vs slug IDs** — `/courses/[id]` page guards with `isNaN(Number(params.id))`. Legacy slug links (`cc-01`) will 404 — this is the documented and accepted migration behaviour. ✅
4. **Admin token key** — `admin-courses.ts` reads `localStorage.getItem('admin_token')`, which is exactly what `app/admin/login/page.tsx` writes. ✅
5. **User auth token key** — `auth-context.tsx` uses `logicemb_token` / `logicemb_user`; `app/login/page.tsx` and `app/signup/page.tsx` both call `signIn()` from `useAuth()` which writes those keys. ✅
6. **`get_courses()` service** — filters by `is_published=True`, so both public and admin lists show only published courses. Admin cannot see drafts via this endpoint. Noted as accepted limitation (no admin-specific endpoint exists in backend). ✅

---

## Git Commits

Three commits exist on `main` (unpushed):
- `2689e2f` — `feat: add API client layer and AuthContext (FEAT-001)`
- `0cd3f11` — `feat: wire auth flows and public courses pages to API (FEAT-002)`
- `0c54160` — `feat: wire admin courses CRUD to API (FEAT-003)`

No new commit needed — all changes were already committed in prior steps.
