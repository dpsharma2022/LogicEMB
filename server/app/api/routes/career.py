from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.career import (
    JobPostingCreate,
    JobPostingUpdate,
    JobPostingResponse,
    JobApplicationCreate,
    JobApplicationUpdate,
    JobApplicationResponse
)
from app.services.career import JobPostingService, JobApplicationService
from app.core.dependencies import get_current_user, get_current_admin_user
from app.core.permissions import require_permission
from app.models.user import User

router = APIRouter()


# Public Job Posting Routes
@router.get("/jobs", response_model=List[JobPostingResponse])
def get_all_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    department: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get all active job postings (public endpoint)
    """
    if department:
        return JobPostingService.get_job_postings_by_department(db, department, active_only=True)
    return JobPostingService.get_all_job_postings(db, skip, limit, active_only=True)


@router.get("/jobs/{job_id}", response_model=JobPostingResponse)
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific job posting by ID (public endpoint)
    """
    return JobPostingService.get_job_posting(db, job_id)


# Public Job Application Routes
@router.post("/jobs/{job_id}/apply", response_model=JobApplicationResponse, status_code=status.HTTP_201_CREATED)
def apply_for_job(
    job_id: int,
    application: JobApplicationCreate,
    db: Session = Depends(get_db)
):
    """
    Submit a job application (public endpoint)
    """
    # Ensure job_posting_id matches the URL parameter
    application.job_posting_id = job_id
    return JobApplicationService.create_application(db, application)


# Admin Job Posting Routes
@router.post("/admin/jobs", response_model=JobPostingResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_permission("careers", "edit"))])
def create_job_posting(
    job_data: JobPostingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Create a new job posting (admin only)
    """
    return JobPostingService.create_job_posting(db, job_data)


@router.get("/admin/jobs", response_model=List[JobPostingResponse], dependencies=[Depends(require_permission("careers", "read"))])
def get_all_jobs_admin(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    active_only: bool = Query(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get all job postings including inactive (admin only)
    """
    return JobPostingService.get_all_job_postings(db, skip, limit, active_only)


@router.put("/admin/jobs/{job_id}", response_model=JobPostingResponse, dependencies=[Depends(require_permission("careers", "edit"))])
def update_job_posting(
    job_id: int,
    job_data: JobPostingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Update a job posting (admin only)
    """
    return JobPostingService.update_job_posting(db, job_id, job_data)


@router.delete("/admin/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_permission("careers", "delete"))])
def delete_job_posting(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Delete a job posting (admin only)
    """
    JobPostingService.delete_job_posting(db, job_id)
    return None


# Admin Job Application Routes
@router.get("/admin/applications", response_model=List[JobApplicationResponse], dependencies=[Depends(require_permission("careers", "read"))])
def get_all_applications(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get all job applications (admin only)
    """
    return JobApplicationService.get_all_applications(db, skip, limit, status)


@router.get("/admin/jobs/{job_id}/applications", response_model=List[JobApplicationResponse], dependencies=[Depends(require_permission("careers", "read"))])
def get_applications_by_job(
    job_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get all applications for a specific job (admin only)
    """
    return JobApplicationService.get_applications_by_job(db, job_id, skip, limit)


@router.get("/admin/applications/{application_id}", response_model=JobApplicationResponse, dependencies=[Depends(require_permission("careers", "read"))])
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get a specific application (admin only)
    """
    return JobApplicationService.get_application(db, application_id)


@router.put("/admin/applications/{application_id}", response_model=JobApplicationResponse, dependencies=[Depends(require_permission("careers", "edit"))])
def update_application(
    application_id: int,
    application_data: JobApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Update application status/notes (admin only)
    """
    return JobApplicationService.update_application(db, application_id, application_data)


@router.delete("/admin/applications/{application_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_permission("careers", "delete"))])
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Delete an application (admin only)
    """
    JobApplicationService.delete_application(db, application_id)
    return None


# Statistics Routes (admin only)
@router.get("/admin/stats/jobs", dependencies=[Depends(require_permission("careers", "read"))])
def get_job_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get job posting statistics (admin only)
    """
    return {
        "active_jobs": JobPostingService.get_active_count(db)
    }


@router.get("/admin/stats/applications", dependencies=[Depends(require_permission("careers", "read"))])
def get_application_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Get application statistics (admin only)
    """
    return {
        "pending": JobApplicationService.get_application_count_by_status(db, "pending"),
        "reviewing": JobApplicationService.get_application_count_by_status(db, "reviewing"),
        "interview": JobApplicationService.get_application_count_by_status(db, "interview"),
        "rejected": JobApplicationService.get_application_count_by_status(db, "rejected"),
        "accepted": JobApplicationService.get_application_count_by_status(db, "accepted")
    }
