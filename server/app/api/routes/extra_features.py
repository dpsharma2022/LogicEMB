from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_admin_user
from app.db.session import get_db
from app.models.article import Article
from app.models.course import Course, Chapter, Lesson
from app.models.course_review import CourseReview
from app.models.engagement import Bookmark, Comment, Feedback
from app.models.enrollment import Enrollment
from app.models.lesson_progress import LessonProgress
from app.models.resource import Resource
from app.models.user import User
from app.schemas.extra_features import (
    CommentCreate, CommentResponse, FeedbackCreate, FeedbackUpdate,
    FeedbackResponse, ResourceCreate, ResourceUpdate, ResourceResponse,
    EnrollmentResponse, LessonProgressUpdate, LessonProgressResponse,
    CourseReviewCreate, CourseReviewUpdate, CourseReviewResponse,
)

router = APIRouter()


def get_article_or_404(db: Session, article_id: int):
    article = db.get(Article, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


def get_course_or_404(db: Session, course_id: int):
    course = db.get(Course, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


def get_lesson_or_404(db: Session, lesson_id: int):
    lesson = db.get(Lesson, lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson


def ensure_course_access(db: Session, course: Course, user: User):
    if course.instructor_id == user.id or user.role == "admin":
        return
    enrollment = db.query(Enrollment).filter(
        Enrollment.course_id == course.id,
        Enrollment.user_id == user.id,
        Enrollment.status == "active",
    ).first()
    if not enrollment:
        raise HTTPException(status_code=403, detail="You must be enrolled in this course")


# COMMENTS
@router.get("/articles/{article_id}/comments/", response_model=list[CommentResponse], tags=["Comments"])
def list_comments(article_id: int, db: Session = Depends(get_db)):
    article = get_article_or_404(db, article_id)
    if not article.is_published:
        raise HTTPException(status_code=404, detail="Article not found")
    return db.query(Comment).filter(
        Comment.article_id == article_id, Comment.is_approved.is_(True)
    ).order_by(Comment.created_at.asc()).all()


@router.post("/articles/{article_id}/comments/", response_model=CommentResponse, status_code=201, tags=["Comments"])
def create_comment(article_id: int, payload: CommentCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    article = get_article_or_404(db, article_id)
    if not article.is_published:
        raise HTTPException(status_code=404, detail="Article not found")
    comment = Comment(article_id=article_id, user_id=user.id, content=payload.content)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.get("/me/comments/", response_model=list[CommentResponse], tags=["Comments"])
def my_comments(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Comment).filter(Comment.user_id == user.id).order_by(Comment.created_at.desc()).all()


@router.patch("/comments/{comment_id}/approve", response_model=CommentResponse, tags=["Comments"])
def approve_comment(comment_id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    comment = db.get(Comment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    comment.is_approved = True
    db.commit()
    db.refresh(comment)
    return comment


@router.delete("/comments/{comment_id}", status_code=204, tags=["Comments"])
def delete_comment(comment_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    comment = db.get(Comment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment.user_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this comment")
    db.delete(comment)
    db.commit()
    return None


# BOOKMARKS
@router.get("/me/bookmarks/", tags=["Bookmarks"])
def list_bookmarks(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(Bookmark).filter(Bookmark.user_id == user.id).order_by(Bookmark.created_at.desc()).all()
    return [{"id": row.id, "article_id": row.article_id, "created_at": row.created_at,
             "article": {"id": row.article.id, "title": row.article.title, "slug": row.article.slug}}
            for row in rows if row.article is not None]


@router.post("/articles/{article_id}/bookmark", status_code=201, tags=["Bookmarks"])
def add_bookmark(article_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    article = get_article_or_404(db, article_id)
    if not article.is_published:
        raise HTTPException(status_code=404, detail="Article not found")
    existing = db.query(Bookmark).filter(Bookmark.article_id == article_id, Bookmark.user_id == user.id).first()
    if existing:
        return {"success": True, "message": "Article already bookmarked", "data": {"id": existing.id, "article_id": article_id}}
    bookmark = Bookmark(article_id=article_id, user_id=user.id)
    db.add(bookmark)
    db.commit()
    db.refresh(bookmark)
    return {"success": True, "message": "Article bookmarked", "data": {"id": bookmark.id, "article_id": article_id}}


@router.delete("/articles/{article_id}/bookmark", status_code=204, tags=["Bookmarks"])
def remove_bookmark(article_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    bookmark = db.query(Bookmark).filter(Bookmark.article_id == article_id, Bookmark.user_id == user.id).first()
    if not bookmark:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    db.delete(bookmark)
    db.commit()
    return None


# FEEDBACK
@router.post("/feedback/", response_model=FeedbackResponse, status_code=201, tags=["Feedback"])
def create_feedback(payload: FeedbackCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    feedback = Feedback(user_id=user.id, subject=payload.subject, message=payload.message)
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


@router.get("/me/feedback/", response_model=list[FeedbackResponse], tags=["Feedback"])
def list_my_feedback(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Feedback).filter(Feedback.user_id == user.id).order_by(Feedback.created_at.desc()).all()


@router.get("/admin/feedback/", response_model=list[FeedbackResponse], tags=["Feedback"])
def list_all_feedback(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return db.query(Feedback).order_by(Feedback.created_at.desc()).all()


@router.patch("/admin/feedback/{feedback_id}", response_model=FeedbackResponse, tags=["Feedback"])
def update_feedback(feedback_id: int, payload: FeedbackUpdate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    feedback = db.get(Feedback, feedback_id)
    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")
    feedback.is_resolved = payload.is_resolved
    db.commit()
    db.refresh(feedback)
    return feedback


# RESOURCES
@router.get("/lessons/{lesson_id}/resources/", response_model=list[ResourceResponse], tags=["Resources"])
def list_resources(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lesson = get_lesson_or_404(db, lesson_id)
    chapter = db.get(Chapter, lesson.chapter_id)
    course = get_course_or_404(db, chapter.course_id)
    if not lesson.is_free_preview:
        ensure_course_access(db, course, user)
    return db.query(Resource).filter(Resource.lesson_id == lesson_id).order_by(Resource.created_at.asc()).all()


@router.post("/lessons/{lesson_id}/resources/", response_model=ResourceResponse, status_code=201, tags=["Resources"])
def create_resource(lesson_id: int, payload: ResourceCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lesson = get_lesson_or_404(db, lesson_id)
    chapter = db.get(Chapter, lesson.chapter_id)
    course = get_course_or_404(db, chapter.course_id)
    if course.instructor_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to manage resources")
    resource = Resource(lesson_id=lesson_id, **payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


@router.put("/resources/{resource_id}", response_model=ResourceResponse, tags=["Resources"])
def update_resource(resource_id: int, payload: ResourceUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resource = db.get(Resource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    lesson = get_lesson_or_404(db, resource.lesson_id)
    course = get_course_or_404(db, db.get(Chapter, lesson.chapter_id).course_id)
    if course.instructor_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to manage resources")
    for key, value in payload.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(resource, key, value)
    db.commit()
    db.refresh(resource)
    return resource


@router.delete("/resources/{resource_id}", status_code=204, tags=["Resources"])
def delete_resource(resource_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resource = db.get(Resource, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    lesson = get_lesson_or_404(db, resource.lesson_id)
    course = get_course_or_404(db, db.get(Chapter, lesson.chapter_id).course_id)
    if course.instructor_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to manage resources")
    db.delete(resource)
    db.commit()
    return None


# ENROLLMENTS
@router.post("/courses/{course_id}/enroll", response_model=EnrollmentResponse, status_code=201, tags=["Enrollments"])
def enroll_in_course(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = get_course_or_404(db, course_id)
    if not course.is_published:
        raise HTTPException(status_code=404, detail="Course not found")
    if course.instructor_id == user.id:
        raise HTTPException(status_code=400, detail="Instructor cannot enroll in own course")
    if course.price > 0:
        raise HTTPException(status_code=402, detail="Payment is required; payment gateway integration is not configured")
    existing = db.query(Enrollment).filter(Enrollment.course_id == course_id, Enrollment.user_id == user.id).first()
    if existing:
        if existing.status != "active":
            existing.status = "active"
            db.commit()
            db.refresh(existing)
        else:
            raise HTTPException(status_code=409, detail="Already enrolled in this course")
        return existing
    enrollment = Enrollment(course_id=course_id, user_id=user.id, status="active")
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


@router.get("/me/enrollments/", response_model=list[EnrollmentResponse], tags=["Enrollments"])
def list_my_enrollments(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Enrollment).filter(Enrollment.user_id == user.id).order_by(Enrollment.enrolled_at.desc()).all()


@router.get("/courses/{course_id}/enrollments/", response_model=list[EnrollmentResponse], tags=["Enrollments"])
def list_course_enrollments(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = get_course_or_404(db, course_id)
    if course.instructor_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view enrollments")
    return db.query(Enrollment).filter(Enrollment.course_id == course_id).order_by(Enrollment.enrolled_at.desc()).all()


@router.delete("/courses/{course_id}/enroll", status_code=204, tags=["Enrollments"])
def unenroll_from_course(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    enrollment = db.query(Enrollment).filter(Enrollment.course_id == course_id, Enrollment.user_id == user.id).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    db.delete(enrollment)
    db.commit()
    return None


# LESSON PROGRESS
@router.put("/lessons/{lesson_id}/progress", response_model=LessonProgressResponse, tags=["Lesson Progress"])
def update_lesson_progress(lesson_id: int, payload: LessonProgressUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lesson = get_lesson_or_404(db, lesson_id)
    chapter = db.get(Chapter, lesson.chapter_id)
    course = get_course_or_404(db, chapter.course_id)
    ensure_course_access(db, course, user)
    progress = db.query(LessonProgress).filter(LessonProgress.lesson_id == lesson_id, LessonProgress.user_id == user.id).first()
    now = datetime.now(timezone.utc)
    if progress is None:
        progress = LessonProgress(user_id=user.id, lesson_id=lesson_id)
        db.add(progress)
    progress.is_completed = payload.is_completed
    progress.completed_at = now if payload.is_completed else None
    progress.last_accessed_at = now
    db.commit()
    db.refresh(progress)
    return progress


@router.get("/me/progress/", response_model=list[LessonProgressResponse], tags=["Lesson Progress"])
def list_my_progress(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(LessonProgress).filter(LessonProgress.user_id == user.id).order_by(LessonProgress.last_accessed_at.desc()).all()


@router.get("/courses/{course_id}/progress/", response_model=list[LessonProgressResponse], tags=["Lesson Progress"])
def list_course_progress(course_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = get_course_or_404(db, course_id)
    if course.instructor_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view course progress")
    lesson_ids = db.query(Lesson.id).join(Chapter).filter(Chapter.course_id == course_id).subquery()
    return db.query(LessonProgress).filter(LessonProgress.lesson_id.in_(lesson_ids)).order_by(LessonProgress.user_id, LessonProgress.lesson_id).all()


# COURSE REVIEWS
@router.get("/courses/{course_id}/reviews/", response_model=list[CourseReviewResponse], tags=["Course Reviews"])
def list_course_reviews(course_id: int, db: Session = Depends(get_db)):
    course = get_course_or_404(db, course_id)
    if not course.is_published:
        raise HTTPException(status_code=404, detail="Course not found")
    return db.query(CourseReview).filter(CourseReview.course_id == course_id).order_by(CourseReview.created_at.desc()).all()


@router.post("/courses/{course_id}/reviews/", response_model=CourseReviewResponse, status_code=201, tags=["Course Reviews"])
def create_course_review(course_id: int, payload: CourseReviewCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = get_course_or_404(db, course_id)
    if not course.is_published:
        raise HTTPException(status_code=404, detail="Course not found")
    ensure_course_access(db, course, user)
    existing = db.query(CourseReview).filter(CourseReview.course_id == course_id, CourseReview.user_id == user.id).first()
    if existing:
        raise HTTPException(status_code=409, detail="You have already reviewed this course")
    review = CourseReview(course_id=course_id, user_id=user.id, **payload.model_dump())
    db.add(review)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="You have already reviewed this course")
    db.refresh(review)
    return review


@router.put("/reviews/{review_id}", response_model=CourseReviewResponse, tags=["Course Reviews"])
def update_course_review(review_id: int, payload: CourseReviewUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    review = db.get(CourseReview, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this review")
    for key, value in payload.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(review, key, value)
    db.commit()
    db.refresh(review)
    return review


@router.delete("/reviews/{review_id}", status_code=204, tags=["Course Reviews"])
def delete_course_review(review_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    review = db.get(CourseReview, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this review")
    db.delete(review)
    db.commit()
    return None
