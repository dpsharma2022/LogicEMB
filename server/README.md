# LogicEMB Backend

FastAPI backend for the LogicEMB learning management platform.

## Requirements

- Python 3.11 or newer
- PostgreSQL
- pip

## Local setup (Windows PowerShell)

```powershell
py -m venv venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set your PostgreSQL password and a strong `JWT_SECRET_KEY`. Do not commit or share `.env`.

Create the PostgreSQL database named `logicemb_db`, then apply migrations:

```powershell
alembic upgrade head
```

Start the API:

```powershell
python -m uvicorn main:app --reload
```

- API root: http://127.0.0.1:8000/
- Swagger UI: http://127.0.0.1:8000/docs

## Implemented API areas

- Authentication and users
- Categories
- Articles and article version history
- Courses, chapters, lessons
- Quizzes, questions and options
- Comments and moderation
- Article bookmarks
- User feedback and admin resolution
- Lesson resources
- Course enrollments
- Lesson progress tracking
- Course reviews

All routes are under `/api/v1` except the root health message. Use the Swagger UI to inspect request and response schemas.

## Important scope notes

- Course enrollment currently creates an active enrollment record. No payment gateway or payment verification is integrated; paid-course access must be connected to a trusted payment workflow before production.
- Resource records store externally hosted `file_url` values. File upload/storage integration is not included.
- Email delivery, production hosting, HTTPS, backups, monitoring, and production security review must be configured separately.
- Public listing of comments only returns approved comments. New comments require admin approval.
- Course reviews require an active enrollment (or course instructor/admin access).

## Security

Never share `.env`, database credentials, JWT secrets, access tokens, or production backups publicly. The distributable project ZIP intentionally excludes `.env`, the local virtual environment, and Git internals. Create your own `.env` from `.env.example` on the target machine.
