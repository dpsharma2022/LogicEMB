from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.enrollment import Enrollment
from app.models.course import Course
from app.schemas.common import CommonResponse
from app.core.response import success_response

router = APIRouter()


@router.get("/my", response_model=CommonResponse)
def get_my_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all courses the current user is enrolled in."""
    enrollments = db.scalars(
        select(Enrollment).where(
            Enrollment.user_id == current_user.id,
            Enrollment.status == "active"
        )
    ).all()

    result = []
    for e in enrollments:
        course = db.get(Course, e.course_id)
        if course:
            result.append({
                "id": e.id,
                "courseId": e.course_id,
                "courseTitle": course.title,
                "thumbnail_url": course.thumbnail_url,
                "price": course.price,
                "enrolledAt": str(e.enrolled_at),
                "progress": 0,
            })

    return success_response(
        message="Enrollments fetched",
        data={"enrollments": result, "count": len(result)}
    )


@router.post("/{course_id}", response_model=CommonResponse)
def enroll_in_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Enroll current user in a course."""
    course = db.get(Course, course_id)
    if not course or not course.is_published:
        raise HTTPException(status_code=404, detail="Course not found")
    if course.price > 0:
        raise HTTPException(status_code=402, detail="Payment is required; payment gateway integration is not configured")

    existing = db.scalar(
        select(Enrollment).where(
            Enrollment.user_id == current_user.id,
            Enrollment.course_id == course_id
        )
    )
    if existing:
        return success_response(
            message="Already enrolled in this course",
            data={"course_id": course_id, "enrolled_at": str(existing.enrolled_at)}
        )

    enrollment = Enrollment(
        user_id=current_user.id,
        course_id=course_id,
        status="active"
    )
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)

    return success_response(
        message="Enrolled successfully!",
        data={
            "course_id": course_id,
            "course_title": course.title,
            "enrolled_at": str(enrollment.enrolled_at)
        }
    )


@router.get("/{course_id}/status", response_model=CommonResponse)
def check_enrollment(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Check if current user is enrolled in a course."""
    enrollment = db.scalar(
        select(Enrollment).where(
            Enrollment.user_id == current_user.id,
            Enrollment.course_id == course_id
        )
    )
    return success_response(
        message="Status fetched",
        data={"enrolled": enrollment is not None}
    )
