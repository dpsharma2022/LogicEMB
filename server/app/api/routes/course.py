from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_admin_user, get_current_user, ADMIN_ROLES
from app.core.permissions import require_permission
from app.models.user import User
from app.models.course import Chapter, Course, Lesson
from app.models.enrollment import Enrollment
from app.schemas.course import CourseCreate, CourseUpdate, CourseResponse, CourseCurriculumUpdate
from app.schemas.chapter import ChapterResponse
from app.schemas.lesson import LessonResponse
from app.services import course_service

router = APIRouter()


@router.get("/admin/enrollment-stats", dependencies=[Depends(require_permission("analytics", "read"))])
def get_enrollment_stats(
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    count = db.scalar(select(func.count()).select_from(Enrollment)) or 0
    return {"success": True, "data": {"count": count}}


@router.get("/admin/all", response_model=list[CourseResponse], dependencies=[Depends(require_permission("courses", "read"))])
def list_admin_courses(
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return db.query(Course).order_by(Course.updated_at.desc()).all()


@router.get("/admin/{course_id}/content", dependencies=[Depends(require_permission("courses", "read"))])
def get_admin_course_content(
    course_id: int,
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    course = course_service.get_course_by_id(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    # Serialize through the response models — raw ORM instances cannot be
    # JSON-encoded and would otherwise surface as an opaque 500.
    return {
        "course": CourseResponse.model_validate(course).model_dump(mode="json"),
        "chapters": [
            {
                "chapter": ChapterResponse.model_validate(chapter).model_dump(mode="json"),
                "lessons": [
                    LessonResponse.model_validate(lesson).model_dump(mode="json")
                    for lesson in chapter.lessons
                ],
            }
            for chapter in course.chapters
        ],
    }


@router.put("/admin/{course_id}/curriculum", dependencies=[Depends(require_permission("courses", "edit"))])
def replace_admin_course_curriculum(
    course_id: int,
    data: CourseCurriculumUpdate,
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    course = course_service.get_course_by_id(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    try:
        existing_chapters = {chapter.id: chapter for chapter in course.chapters}
        retained_chapter_ids: set[int] = set()
        for chapter_data in data.chapters:
            chapter = existing_chapters.get(chapter_data.id) if chapter_data.id is not None else None
            if chapter_data.id is not None and chapter is None:
                raise HTTPException(status_code=400, detail="Chapter does not belong to this course")
            if chapter is None:
                chapter = Chapter(course_id=course.id)
                db.add(chapter)
                db.flush()
            retained_chapter_ids.add(chapter.id)
            chapter.title = chapter_data.title
            chapter.description = chapter_data.description
            chapter.order = chapter_data.order
            chapter.is_published = chapter_data.is_published

            existing_lessons = {lesson.id: lesson for lesson in chapter.lessons}
            retained_lesson_ids: set[int] = set()
            for lesson_data in chapter_data.lessons:
                lesson = existing_lessons.get(lesson_data.id) if lesson_data.id is not None else None
                if lesson_data.id is not None and lesson is None:
                    raise HTTPException(status_code=400, detail="Lesson does not belong to this chapter")
                if lesson is None:
                    lesson = Lesson(chapter_id=chapter.id)
                    db.add(lesson)
                else:
                    retained_lesson_ids.add(lesson.id)
                lesson.title = lesson_data.title
                lesson.video_url = lesson_data.video_url
                lesson.duration_minutes = lesson_data.duration_minutes
                lesson.order = lesson_data.order
                lesson.is_free_preview = lesson_data.is_free_preview
                lesson.is_published = lesson_data.is_published
                if lesson_data.content is not None:
                    lesson.content = lesson_data.content
            for lesson_id, lesson in existing_lessons.items():
                if lesson_id not in retained_lesson_ids:
                    db.delete(lesson)
        for chapter_id, chapter in existing_chapters.items():
            if chapter_id not in retained_chapter_ids:
                db.delete(chapter)
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise
    return {"success": True, "chapter_count": len(data.chapters)}


@router.get("/", response_model=list[CourseResponse])
def list_courses(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return course_service.get_courses(
        db,
        skip=skip,
        limit=limit
    )


@router.get("/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    db: Session = Depends(get_db)
):
    course = course_service.get_course_by_id(db, course_id)

    if not course or not course.is_published:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    return course
@router.post("/", response_model=CourseResponse, status_code=201, dependencies=[Depends(require_permission("courses", "edit"))])
def create_course(
    course_data: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    return course_service.create_course(
        db,
        course_data,
        instructor_id=current_user.id
    )
@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    course = course_service.get_course_by_id(db, course_id)

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if course.instructor_id != current_user.id and current_user.role not in ADMIN_ROLES:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this course"
        )

    return course_service.update_course(
        db,
        course,
        course_data
    )
@router.delete("/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    course = course_service.get_course_by_id(db, course_id)

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if course.instructor_id != current_user.id and current_user.role not in ADMIN_ROLES:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to delete this course"
        )

    course_service.delete_course(db, course)

    return {
        "success": True,
        "message": "Course deleted successfully",
        "data": None
    }
