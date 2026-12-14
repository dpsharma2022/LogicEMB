from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.career import JobPosting, JobApplication
from app.schemas.career import (
    JobPostingCreate,
    JobPostingUpdate,
    JobPostingResponse,
    JobApplicationCreate,
    JobApplicationUpdate,
    JobApplicationResponse,
    JobApplicationWithJob
)
from app.repositories.career import JobPostingRepository, JobApplicationRepository


class JobPostingService:
    """Service layer for job posting operations"""

    @staticmethod
    def create_job_posting(db: Session, job_data: JobPostingCreate) -> JobPostingResponse:
        """Create a new job posting"""
        job = JobPostingRepository.create(db, job_data)
        return JobPostingResponse.model_validate(job)

    @staticmethod
    def get_job_posting(db: Session, job_id: int) -> JobPostingResponse:
        """Get a job posting by ID"""
        job = JobPostingRepository.get_by_id(db, job_id)
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job posting with ID {job_id} not found"
            )
        return JobPostingResponse.model_validate(job)

    @staticmethod
    def get_all_job_postings(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        active_only: bool = True
    ) -> List[JobPostingResponse]:
        """Get all job postings"""
        jobs = JobPostingRepository.get_all(db, skip, limit, active_only)
        return [JobPostingResponse.model_validate(job) for job in jobs]

    @staticmethod
    def get_job_postings_by_department(
        db: Session,
        department: str,
        active_only: bool = True
    ) -> List[JobPostingResponse]:
        """Get job postings by department"""
        jobs = JobPostingRepository.get_by_department(db, department, active_only)
        return [JobPostingResponse.model_validate(job) for job in jobs]

    @staticmethod
    def update_job_posting(
        db: Session,
        job_id: int,
        job_data: JobPostingUpdate
    ) -> JobPostingResponse:
        """Update a job posting"""
        job = JobPostingRepository.update(db, job_id, job_data)
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job posting with ID {job_id} not found"
            )
        return JobPostingResponse.model_validate(job)

    @staticmethod
    def delete_job_posting(db: Session, job_id: int) -> bool:
        """Delete a job posting"""
        success = JobPostingRepository.delete(db, job_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job posting with ID {job_id} not found"
            )
        return success

    @staticmethod
    def get_active_count(db: Session) -> int:
        """Get count of active job postings"""
        return JobPostingRepository.count_active(db)


class JobApplicationService:
    """Service layer for job application operations"""

    @staticmethod
    def create_application(
        db: Session,
        application_data: JobApplicationCreate
    ) -> JobApplicationResponse:
        """Create a new job application"""
        # Verify job posting exists and is active
        job = JobPostingRepository.get_by_id(db, application_data.job_posting_id)
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job posting with ID {application_data.job_posting_id} not found"
            )
        if not job.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This job posting is no longer accepting applications"
            )

        application = JobApplicationRepository.create(db, application_data)
        return JobApplicationResponse.model_validate(application)

    @staticmethod
    def get_application(db: Session, application_id: int) -> JobApplicationResponse:
        """Get a job application by ID"""
        application = JobApplicationRepository.get_by_id(db, application_id)
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Application with ID {application_id} not found"
            )
        return JobApplicationResponse.model_validate(application)

    @staticmethod
    def get_all_applications(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None
    ) -> List[JobApplicationResponse]:
        """Get all job applications"""
        applications = JobApplicationRepository.get_all(db, skip, limit, status)
        return [JobApplicationResponse.model_validate(app) for app in applications]

    @staticmethod
    def get_applications_by_job(
        db: Session,
        job_posting_id: int,
        skip: int = 0,
        limit: int = 100
    ) -> List[JobApplicationResponse]:
        """Get applications for a specific job posting"""
        applications = JobApplicationRepository.get_by_job(db, job_posting_id, skip, limit)
        return [JobApplicationResponse.model_validate(app) for app in applications]

    @staticmethod
    def get_applications_by_email(
        db: Session,
        email: str
    ) -> List[JobApplicationResponse]:
        """Get all applications by email"""
        applications = JobApplicationRepository.get_by_email(db, email)
        return [JobApplicationResponse.model_validate(app) for app in applications]

    @staticmethod
    def update_application(
        db: Session,
        application_id: int,
        application_data: JobApplicationUpdate
    ) -> JobApplicationResponse:
        """Update a job application (admin only)"""
        application = JobApplicationRepository.update(db, application_id, application_data)
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Application with ID {application_id} not found"
            )
        return JobApplicationResponse.model_validate(application)

    @staticmethod
    def delete_application(db: Session, application_id: int) -> bool:
        """Delete a job application"""
        success = JobApplicationRepository.delete(db, application_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Application with ID {application_id} not found"
            )
        return success

    @staticmethod
    def get_application_count_by_status(db: Session, status: str) -> int:
        """Get count of applications by status"""
        return JobApplicationRepository.count_by_status(db, status)

    @staticmethod
    def get_application_count_by_job(db: Session, job_posting_id: int) -> int:
        """Get count of applications for a specific job"""
        return JobApplicationRepository.count_by_job(db, job_posting_id)
