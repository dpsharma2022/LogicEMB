from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


# Job Posting Schemas
class JobPostingBase(BaseModel):
    title: str = Field(..., max_length=200)
    department: str = Field(..., max_length=100)
    location: str = Field(..., max_length=100)
    type: str = Field(..., max_length=50)
    experience: str = Field(..., max_length=50)
    description: str
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None
    salary_range: Optional[str] = Field(None, max_length=100)
    is_active: bool = True


class JobPostingCreate(JobPostingBase):
    pass


class JobPostingUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=200)
    department: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    type: Optional[str] = Field(None, max_length=50)
    experience: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = None
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None
    salary_range: Optional[str] = Field(None, max_length=100)
    is_active: Optional[bool] = None


class JobPostingResponse(JobPostingBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Job Application Schemas
class JobApplicationBase(BaseModel):
    job_posting_id: int
    full_name: str = Field(..., max_length=200)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    resume_url: Optional[str] = Field(None, max_length=500)
    cover_letter: Optional[str] = None
    linkedin_url: Optional[str] = Field(None, max_length=500)
    portfolio_url: Optional[str] = Field(None, max_length=500)
    years_of_experience: Optional[int] = None
    current_location: Optional[str] = Field(None, max_length=100)


class JobApplicationCreate(JobApplicationBase):
    pass


class JobApplicationUpdate(BaseModel):
    status: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = None


class JobApplicationResponse(JobApplicationBase):
    id: int
    status: str
    notes: Optional[str] = None
    applied_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Combined response with job details
class JobApplicationWithJob(JobApplicationResponse):
    job_title: str
    job_department: str
