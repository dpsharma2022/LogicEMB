# Implementation Plan — LogicEMB Backend Integration

**Project root:** `d:/side-agency/web-dev/logicemb`
**Backend base URL:** `http://127.0.0.1:8000/api/v1`
**Build command:** `npm run build` (from project root)

---

## Key design decisions

1. **API client pattern** — a single `lib/api-client.ts` fetch wrapper with a custom `ApiError` class, then per-domain modules (`lib/api/auth.ts`, `lib/api/courses.ts`, etc.). This keeps error handling in one place instead of scattered across pages.

2. **Auth storage** — JWT token stored in `localStorage` under key `logicemb_token`, user object under `logicemb_user`. A React Context (`lib/contexts/auth-context.tsx`) wraps the app so any page can call `useAuth()`. Admin continues using `admin_logged_in` / `admin_token` in localStorage (unchanged convention, only the credential check changes).

3. **ID mapping** — The backend uses integer IDs; the existing static courses use string IDs like `cc-01`. The `/courses/[id]` page will call `notFound()` when `params.id` is not a valid integer, cleanly handling the transition. Static data files (`lib/courses-data.ts`) are **not deleted** — they remain as fallback for pages not yet integrated.

4. **Admin partial integration** — Tutorials and projects have no backend endpoints. They keep their localStorage CRUD unchanged. Only the courses section of the admin panel calls the API.

5. **Category filtering** — The backend `CourseResponse` returns `category_id` (integer), not a category name string. The public courses page will keep its frontend filter pills but filter over the fetched course list by title/description text match until a category-name join is wired (a future step).

---

## FEAT-001: API layer & AuthContext (foundation — implement first)

- [ ] 1. Create `.env.local` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1`.
      Files: `.env.local`
      Verify: `npm run build` — Next.js reads the env file without errors.

- [ ] 2. Create `lib/api-client.ts` — typed fetch wrapper with `ApiError` class and `apiRequest<T>` function that injects the base URL, `Content-Type: application/json`, optional Bearer token, throws on non-2xx.
      Files: `lib/api-client.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 3. Create `lib/api/auth.ts` — `LoginRequest`, `AuthUser`, `LoginData`, `CommonResponse<T>` interfaces plus `login()` function calling `POST /auth/login`.
      Files: `lib/api/auth.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 4. Create `lib/api/users.ts` — `RegisterRequest`, `ProfileData` interfaces plus `registerUser()` and `getProfile()` functions.
      Files: `lib/api/users.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 5. Create `lib/api/categories.ts` — `CategoryResponse` interface plus `getCategories()`.
      Files: `lib/api/categories.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 6. Create `lib/api/articles.ts` — `ArticleResponse` interface plus `getArticles()` and `getArticleById()`.
      Files: `lib/api/articles.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 7. Create `lib/api/courses.ts` — `CourseResponse`, `ChapterResponse`, `LessonResponse`, `CourseCreate`, `CourseUpdate` interfaces plus `getCourses()`, `getCourseById()`, `createCourse()`, `updateCourse()`, `deleteCourse()`, `getChapters()`, `getLessons()`.
      Files: `lib/api/courses.ts`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 8. Create `lib/contexts/auth-context.tsx` — `'use client'`, `AuthProvider` with localStorage persistence, `useAuth()` hook exposing `{ user, token, isLoading, signIn, signOut }`.
      Files: `lib/contexts/auth-context.tsx`
      Verify: `npm run build` — 0 TypeScript errors.

- [ ] 9. Modify `app/layout.tsx` — wrap `<LayoutContent>` with `<AuthProvider>` imported from `lib/contexts/auth-context.tsx`.
      Files: `app/layout.tsx`
      Verify: `npm run build` — 0 TypeScript errors; app still renders.

---

## FEAT-002: User-facing auth & public courses pages (depends on FEAT-001)

- [ ] 10. Modify `app/login/page.tsx` — replace `console.log` in `handleSubmit` with real API call to `login()`, call `signIn()` from `useAuth()` on success, `router.push('/')`, show error state on failure. Keep all JSX unchanged.
       Files: `app/login/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 11. Modify `app/signup/page.tsx` — replace `console.log` with `registerUser()` call, validate password match, auto-login after registration, redirect to `/`. Show API errors inline.
       Files: `app/signup/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 12. Modify `app/admin/login/page.tsx` — replace `setTimeout` + hardcoded credential check with `login()` API call. Treat the `username` field as email (update placeholder). Store `admin_token` in localStorage on success. Remove the demo credentials badge. Keep all layout JSX.
       Files: `app/admin/login/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 13. Modify `app/courses/page.tsx` — add `useEffect` + `useState` to fetch from `getCourses()` on mount. Map `CourseResponse` to the display shape the grid card renders (use `id.toString()` for `Link href`, `thumbnail_url` as image, `title` as `bannerTitle`, `description`). Show loading skeletons and error state. Keep filter/search logic and all JSX.
       Files: `app/courses/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 14. Modify `app/courses/[id]/page.tsx` — replace `ALL_COURSES.find()` with `useEffect` calling `getCourseById(Number(params.id))` and `getChapters()` / `getLessons()`. Guard against non-numeric IDs with `notFound()`. Provide sensible defaults for fields not in `CourseResponse` (banner gradient, badge label, rating). Keep all section JSX.
       Files: `app/courses/[id]/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

---

## FEAT-003: Admin courses CRUD via API (depends on FEAT-001; independent of FEAT-002)

- [ ] 15. Create `lib/api/admin-courses.ts` — wrappers that read `admin_token` from localStorage and call the courses API functions. Export `adminGetCourses`, `adminCreateCourse`, `adminUpdateCourse`, `adminDeleteCourse`.
       Files: `lib/api/admin-courses.ts`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 16. Modify `app/admin/courses/page.tsx` — replace `getCourses()` / `deleteCourse()` from data-manager with `adminGetCourses()` / `adminDeleteCourse()`. Make `loadCourses` async. Update `TableColumn` definitions to match `CourseResponse` fields (id, title, category_id, slug, price).
       Files: `app/admin/courses/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 17. Modify `app/admin/courses/add/page.tsx` — replace `saveCourse()` with `adminCreateCourse()`. Map form `image` → `thumbnail_url`. Send only `CourseCreate` fields (title, slug, description, thumbnail_url, price=0) to the API; keep the rest of the form fields as local display metadata.
       Files: `app/admin/courses/add/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 18. Modify `app/admin/courses/[id]/edit/page.tsx` — replace `getCourse()` / `saveCourse()` with `adminGetCourses()` (find by numeric id) and `adminUpdateCourse()`. Send only `CourseUpdate` fields to the API.
       Files: `app/admin/courses/[id]/edit/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

- [ ] 19. Modify `app/admin/page.tsx` — replace `getCourses()` localStorage call with `adminGetCourses()` for the courses stat. Keep tutorials/projects/users stats from localStorage.
       Files: `app/admin/page.tsx`
       Verify: `npm run build` — 0 TypeScript errors.

---

## TypeScript interfaces reference

```ts
// lib/api/auth.ts
interface LoginRequest { email: string; password: string }
interface AuthUser { id: number; full_name: string; email: string }
interface LoginData { access_token: string; token_type: string; user: AuthUser }
interface CommonResponse<T> { success: boolean; message: string; data: T }

// lib/api/users.ts
interface RegisterRequest { full_name: string; email: string; password: string }
interface ProfileData { id: number; full_name: string; email: string }

// lib/api/courses.ts
interface CourseResponse {
  id: number; title: string; slug: string; description: string | null;
  thumbnail_url: string | null; instructor_id: number; category_id: number | null;
  price: number; is_published: boolean; created_at: string; updated_at: string
}
interface ChapterResponse {
  id: number; course_id: number; title: string; description: string | null;
  order: number; is_published: boolean; created_at: string
}
interface LessonResponse {
  id: number; chapter_id: number; title: string; content: string | null;
  video_url: string | null; duration_minutes: number; order: number;
  is_free_preview: boolean; is_published: boolean; created_at: string
}
interface CourseCreate {
  title: string; slug: string; description?: string;
  thumbnail_url?: string; category_id?: number; price?: number
}
interface CourseUpdate extends Partial<CourseCreate> { is_published?: boolean }

// lib/api/articles.ts
interface ArticleResponse {
  id: number; title: string; slug: string; content: string; summary: string | null;
  category_id: number | null; author_id: number; is_published: boolean;
  created_at: string; updated_at: string
}

// lib/api/categories.ts
interface CategoryResponse {
  id: number; name: string; slug: string; description: string | null;
  parent_id: number | null; is_active: boolean
}
```

---

## Routing considerations

- `/courses/[id]` — `params.id` will be an integer string from the API (e.g. `"1"`). The existing static links use `cc-01` style IDs. When `Number(params.id)` is `NaN`, call `notFound()` immediately. This is the only breakage risk — existing hardcoded `/courses/cc-01` links will 404 until the static data is migrated or redirects are added. That migration is out of scope for this integration.
- `/admin/courses/[id]/edit` — same situation: `params.id` is now a numeric string from the API. Guard with `Number(params.id)` before fetching.

---

## What stays the same (no changes)

- `lib/tutorials-data.ts` — no backend endpoint exists
- `lib/courses-data.ts` — kept as-is; not imported by modified pages but other pages (home, tutorials) still use it
- `lib/constants.ts` — unchanged
- `components/` — no changes to any component
- `app/admin/tutorials/` — stays on localStorage
- `app/admin/projects/` — stays on localStorage
- `app/admin/users/` — stays on localStorage
- `app/projects/page.tsx` — static; no backend endpoint for projects
- All other public pages — no backend integration needed in this pass
