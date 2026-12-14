# LogicEMB Backend — Requirements, Contents, and Handoff Status

This document describes the code included in this ZIP. It distinguishes implemented code from integrations and checks that still need to be completed before production deployment.

## 1. Technology requirements

- Python 3.11 or newer (Python 3.13 is a sensible deployment target; use a supported version compatible with the pinned dependencies).
- PostgreSQL database server.
- `pip` and a Python virtual environment.
- Packages listed in `requirements.txt`.

### Important package choices

- The project uses `pwdlib[argon2]` in `app/core/security.py` for password hashing. It does **not** use `passlib[bcrypt]`; do not replace the current implementation without changing the code too.
- PostgreSQL uses the `psycopg` 3 driver through `psycopg[binary]`.
- JWT uses `PyJWT`.
- `python-multipart` is included for future form/file upload endpoints. The current Resources API stores a URL; it does not implement binary file storage/upload.

## 2. Included backend structure

- `main.py` — FastAPI application entry point, exception handlers, CORS middleware, and API router registration.
- `app/core/` — configuration, JWT creation/verification, password hashing, auth dependencies, common responses, and exception handlers.
- `app/db/` — SQLAlchemy declarative base and database session dependency.
- `app/models/` — User, Category, Article, ArticleVersion, Course, Chapter, Lesson, Quiz, Question, QuestionOption, Comment, Bookmark, Feedback, Resource, Enrollment, LessonProgress, and CourseReview models.
- `app/schemas/` — Pydantic request/response validation schemas, including quiz/question and extra-feature schemas.
- `app/services/` — database/service logic for authentication, users, categories, articles, courses, chapters, lessons, quizzes, and questions.
- `app/api/routes/` — route handlers for health, auth, users, categories, articles, courses, chapters, lessons, quizzes/questions, and extra LMS features.
- `alembic/` and `alembic.ini` — database migration configuration and revision history.

### Architecture note

The extra-feature endpoints (comments, bookmarks, feedback, resources, enrollments, lesson progress, and course reviews) are currently implemented in `app/api/routes/extra_features.py` and use SQLAlchemy queries there. Dedicated service modules for each of those seven features have not been separated out yet. The existing core service modules are present for the earlier modules listed above.

## 3. Implemented API areas

All API routes are registered under `/api/v1`.

- Authentication: `/auth/login`
- Users: `/users/validate`, `/users/register`, `/users/profile`
- Categories: category CRUD under `/categories`
- Articles: article CRUD and article-version endpoints under `/articles`
- Courses: course endpoints under `/courses`
- Chapters: `/courses/{course_id}/chapters/` and `/chapters/{chapter_id}`
- Lessons: `/chapters/{chapter_id}/lessons/` and `/lessons/{lesson_id}`
- Quizzes and questions: quiz routes under `/courses` and question routes under `/quizzes` / `/questions`
- Comments: `/articles/{article_id}/comments/`, `/me/comments/`, moderation and deletion routes
- Bookmarks: `/me/bookmarks/` and article bookmark add/remove routes
- Feedback: `/feedback/`, `/me/feedback/`, and admin feedback routes
- Resources: lesson resource list/create and resource update/delete routes
- Enrollments: course enroll/unenroll and current-user/course enrollment list routes
- Lesson progress: update and current-user/course progress list routes
- Course reviews: course review list/create and review update/delete routes

Use `http://127.0.0.1:8000/docs` after startup for the exact route methods, parameters, and schemas exposed by the application.

## 4. Local setup — Windows PowerShell

Run these commands from the extracted `LogicEMB` project directory:

```powershell
py -m venv venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set:

- `DATABASE_URL` to the local PostgreSQL connection string.
- `JWT_SECRET_KEY` to a long random secret (never use the placeholder in a deployed environment).
- `CORS_ORIGINS` to the frontend origin(s), comma-separated. Local Next.js default is `http://localhost:3000`.

Create the PostgreSQL database named `logicemb_db` (or change the database name in `DATABASE_URL`). Then run:

```powershell
alembic upgrade head
python -m uvicorn main:app --reload
```

Open:

- API root: `http://127.0.0.1:8000/`
- Swagger: `http://127.0.0.1:8000/docs`

## 5. Frontend integration notes

- Local API base URL: `http://127.0.0.1:8000/api/v1`
- Login endpoint: `POST /auth/login`.
- Protected routes use `Authorization: Bearer <access_token>`.
- CORS defaults to `http://localhost:3000` and `http://127.0.0.1:3000`; set `CORS_ORIGINS` for the deployed frontend domain.
- The API currently uses JSON request bodies for the documented application endpoints unless Swagger specifies otherwise.
- The frontend must handle the common response envelope used by auth/user endpoints and the response schemas shown per endpoint in Swagger.

## 6. Known integrations and production work not included

These items must not be represented as already complete:

1. **Payment gateway:** paid-course enrollment is blocked with a payment-required response. No payment provider, webhook, reconciliation, or refund flow is integrated.
2. **File storage/upload:** Resources store externally hosted `file_url` values. No S3/Cloudinary/local upload storage pipeline is implemented.
3. **Email:** no email verification, password-reset email, or transactional email provider is configured.
4. **Deployment:** no production host, domain, HTTPS certificate, managed database, CI/CD, or environment-secret provisioning is included.
5. **Production security/operations:** configure backups, monitoring, logging/alerting, rate limits, secret rotation, database least-privilege credentials, and a security review before launch.
6. **Live database verification:** the ZIP was checked for Python syntax and migration revision-chain consistency in this packaging session; a live PostgreSQL migration and full endpoint integration test were not run here. Run the setup commands above against the target database and test the endpoints in Swagger.
7. **Automated test suite:** a comprehensive pytest suite is not included. Add unit, API, permission, and migration tests before production.

## 7. Security and sharing

- `.env`, the local virtual environment, `.git` internals, Python cache files, and compiled bytecode are intentionally excluded from this distributable ZIP.
- Create `.env` locally from `.env.example` on each machine.
- Never send real database passwords, JWT secrets, access tokens, or production data to the frontend developer. Share this ZIP and the API base URL/documentation instead.
- Rotate any credentials that were previously shared in messages or public locations.

## 8. Packaging validation

Packaging checks performed for this ZIP:

- Python source files compile successfully with `compileall`.
- Alembic revision files form one linear revision chain ending at `3ca1261d5979`.
- Main application entry point includes CORS middleware for the configured frontend origins.

These checks do not replace running the application against a real PostgreSQL database.
