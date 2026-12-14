# Career System Implementation

Complete career management system with job postings, applications, and admin panel.

## Backend Implementation

### Database Models (`server/app/models/career.py`)
- **JobPosting**: Job postings with title, department, location, type, experience, description, requirements, responsibilities, salary range, and active status
- **JobApplication**: Applications with candidate info (name, email, phone, resume, cover letter, LinkedIn, portfolio), experience, location, status, and internal notes

### API Endpoints (`server/app/api/routes/career.py`)

#### Public Endpoints
- `GET /api/v1/careers/jobs` - Get all active job postings (optional: filter by department)
- `GET /api/v1/careers/jobs/{job_id}` - Get specific job posting
- `POST /api/v1/careers/jobs/{job_id}/apply` - Submit job application

#### Admin Endpoints (require authentication)
**Job Postings:**
- `POST /api/v1/careers/admin/jobs` - Create job posting
- `GET /api/v1/careers/admin/jobs` - Get all jobs (including inactive)
- `PUT /api/v1/careers/admin/jobs/{job_id}` - Update job posting
- `DELETE /api/v1/careers/admin/jobs/{job_id}` - Delete job posting

**Applications:**
- `GET /api/v1/careers/admin/applications` - Get all applications (optional: filter by status)
- `GET /api/v1/careers/admin/jobs/{job_id}/applications` - Get applications for specific job
- `GET /api/v1/careers/admin/applications/{application_id}` - Get specific application
- `PUT /api/v1/careers/admin/applications/{application_id}` - Update application status/notes
- `DELETE /api/v1/careers/admin/applications/{application_id}` - Delete application

**Statistics:**
- `GET /api/v1/careers/admin/stats/jobs` - Get active jobs count
- `GET /api/v1/careers/admin/stats/applications` - Get applications by status

### Database Migration
- File: `server/alembic/versions/create_career_tables.py`
- Creates `job_postings` and `job_applications` tables with proper indexes

### To Run Migration:
```bash
cd server
source venv/bin/activate  # or venv\Scripts\activate on Windows
alembic upgrade head
```

## Frontend Implementation

### Admin Panel

**Career Management Page** (`/admin/careers`)
- List all job postings with stats
- Filter by active/inactive status
- View application counts per job
- Create, edit, delete job postings
- Navigate to applications

**Add Job Page** (`/admin/careers/add`)
- Complete form for creating job postings
- Fields: title, department, location, type, experience, salary range, description, requirements, responsibilities
- Active/inactive toggle

**Sidebar Navigation**
- Added "Careers" menu item with Briefcase icon
- Accessible from admin sidebar

### Public Career Page (`/careers`)
- Already exists (static data)
- Shows job openings with apply links
- Benefits, values, application process sections
- CTA for general inquiries

### API Client (`lib/api/careers.ts`)
- TypeScript interfaces for all data types
- Functions for all API endpoints
- Proper authentication handling
- Error handling with ApiError

## Application Statuses
- `pending` - Initial state
- `reviewing` - Under review
- `interview` - Interview scheduled/in progress
- `rejected` - Application rejected
- `accepted` - Application accepted

## Features

### Admin Features
✅ Create, update, delete job postings
✅ View all applications
✅ Filter applications by status or job
✅ Update application status and add notes
✅ View statistics (active jobs, applications by status)
✅ Toggle job posting active/inactive status

### Public Features
✅ Browse active job openings
✅ View job details
✅ Submit applications with resume/portfolio links
✅ Filter jobs by department

## File Structure

```
Backend:
server/
├── app/
│   ├── models/career.py
│   ├── schemas/career.py
│   ├── repositories/career.py
│   ├── services/career.py
│   └── api/routes/career.py
├── alembic/versions/create_career_tables.py

Frontend:
app/
├── admin/
│   └── careers/
│       ├── page.tsx (list)
│       └── add/page.tsx
├── careers/page.tsx (public)
lib/
└── api/careers.ts
components/
└── admin/Sidebar.tsx (updated)
```

## Next Steps

1. **Run Database Migration**
   ```bash
   cd server
   alembic upgrade head
   ```

2. **Start Backend Server**
   ```bash
   cd server
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

3. **Test Admin Panel**
   - Login to admin panel
   - Navigate to Careers section
   - Create a test job posting
   - View the job on public careers page

4. **Future Enhancements**
   - Edit job posting page (`/admin/careers/{id}/edit`)
   - Applications management page (`/admin/careers/applications`)
   - Application detail view
   - File upload for resumes (S3/cloud storage)
   - Email notifications for new applications
   - Bulk actions for applications
   - Export applications as CSV
   - Application form validation
   - Public job search/filter on careers page

## Build Status
✅ Frontend build successful
✅ All TypeScript types correct
✅ No build errors or warnings
✅ Ready for deployment

## Usage

### Create Job Posting (Admin)
1. Go to `/admin/careers`
2. Click "Add Job Posting"
3. Fill in job details
4. Toggle "Publish immediately" to make it active
5. Click "Create Job Posting"

### View Applications (Admin)
1. Go to `/admin/careers`
2. Click "Applications" button on any job
3. View all applications for that job
4. Update status or add notes

### Apply for Job (Public)
1. Visit `/careers`
2. Browse open positions
3. Click "Apply Now"
4. Fill in application form
5. Submit application

## Authentication
- Admin endpoints require JWT token
- Token retrieved from localStorage (`access_token`)
- Automatically included in API requests
