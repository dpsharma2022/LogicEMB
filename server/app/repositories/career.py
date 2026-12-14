from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, desc

from app.models.career import JobPosting, JobApplication
from app.schemas.career import (
    JobPostingCreate,
    JobPostingUpdate,
    JobApplicationCreate,
    JobApplicationUpdate
)


class JobPostingRepository:
    """Repository for job posting database operations"""

    @staticmethod
    def create(db: Session, job_data: JobPostingCreate) -> JobPosting:
        """Create a new job posting"""
        job = JobPosting(**job_data.model_dump())
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    @staticmethod
    def get_by_id(db: Session, job_id: int) -> Optional[JobPosting]:
        """Get a job posting by ID"""
        return db.query(JobPosting).filter(JobPosting.id == job_id).first()

    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        active_only: bool = True
    ) -> List[JobPosting]:
        """Get all job postings"""
        query = db.query(JobPosting)
        if active_only:
            query = query.filter(JobPosting.is_active == True)
        return query.order_by(desc(JobPosting.created_at)).offset(skip).limit(limit).all()

    @staticmethod
    def get_by_department(
        db: Session,
        department: str,
        active_only: bool = True
    ) -> List[JobPosting]:
        """Get job postings by department"""
        query = db.query(JobPosting).filter(JobPosting.department == department)
        if active_only:
            query = query.filter(JobPosting.is_active == True)
        return query.order_by(desc(JobPosting.created_at)).all()

    @staticmethod
    def update(
        db: Session,
        job_id: int,
        job_data: JobPostingUpdate
    ) -> Optional[JobPosting]:
        """Update a job posting"""
        job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
        if not job:
            return None

        update_data = job_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(job, key, value)

        db.commit()
        db.refresh(job)
        return job

    @staticmethod
    def delete(db: Session, job_id: int) -> bool:
        """Delete a job posting"""
        job = db.query(JobPosting).filter(JobPosting.id == job_id).first()
        if not job:
            return False

        db.delete(job)
        db.commit()
        return True

    @staticmethod
    def count_active(db: Session) -> int:
        """Count active job postings"""
        return db.query(JobPosting).filter(JobPosting.is_active == True).count()


class JobApplicationRepository:
    """Repository for job application database operations"""

    @staticmethod
    def create(db: Session, application_data: JobApplicationCreate) -> JobApplication:
        """Create a new job application"""
        application = JobApplication(**application_data.model_dump())
        db.add(application)
        db.commit()
        db.refresh(application)
        return application

    @staticmethod
    def get_by_id(db: Session, application_id: int) -> Optional[JobApplication]:
        """Get a job application by ID"""
        return db.query(JobApplication).filter(JobApplication.id == application_id).first()

    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None
    ) -> List[JobApplication]:
        """Get all job applications"""
        query = db.query(JobApplication)
        if status:
            query = query.filter(JobApplication.status == status)
        return query.order_by(desc(JobApplication.applied_at)).offset(skip).limit(limit).all()

    @staticmethod
    def get_by_job(
        db: Session,
        job_posting_id: int,
        skip: int = 0,
        limit: int = 100
    ) -> List[JobApplication]:
        """Get applications for a specific job posting"""
        return (
            db.query(JobApplication)
            .filter(JobApplication.job_posting_id == job_posting_id)
            .order_by(desc(JobApplication.applied_at))
            .offset(skip)
            .limit(limit)
            .all()
        )

    @staticmethod
    def get_by_email(db: Session, email: str) -> List[JobApplication]:
        """Get all applications by email"""
        return (
            db.query(JobApplication)
            .filter(JobApplication.email == email)
            .order_by(desc(JobApplication.applied_at))
            .all()
        )

    @staticmethod
    def update(
        db: Session,
        application_id: int,
        application_data: JobApplicationUpdate
    ) -> Optional[JobApplication]:
        """Update a job application"""
        application = db.query(JobApplication).filter(
            JobApplication.id == application_id
        ).first()
        if not application:
            return None

        update_data = application_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(application, key, value)

        db.commit()
        db.refresh(application)
        return application

    @staticmethod
    def delete(db: Session, application_id: int) -> bool:
        """Delete a job application"""
        application = db.query(JobApplication).filter(
            JobApplication.id == application_id
        ).first()
        if not application:
            return False

        db.delete(application)
        db.commit()
        return True

    @staticmethod
    def count_by_status(db: Session, status: str) -> int:
        """Count applications by status"""
        return db.query(JobApplication).filter(JobApplication.status == status).count()

    @staticmethod
    def count_by_job(db: Session, job_posting_id: int) -> int:
        """Count applications for a specific job"""
        return db.query(JobApplication).filter(
            JobApplication.job_posting_id == job_posting_id
        ).count()
