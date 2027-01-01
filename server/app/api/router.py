from fastapi import APIRouter

from app.api.routes.quiz import router as quiz_router
from app.api.routes.extra_features import router as extra_features_router
from app.api.routes.lesson import router as lesson_router
from app.api.routes.chapter import router as chapter_router
from app.api.routes.health import router as health_router
from app.api.routes.users import router as users_router
from app.api.routes.auth import router as auth_router
from app.api.routes.categories import router as categories_router
from app.api.routes.article import router as article_router
from app.api.routes.course import router as course_router
from app.api.routes.career import router as career_router
from app.api.routes.enrollment import router as enrollment_router
from app.api.routes.visitors import router as visitors_router
from app.api.routes.tutorial import router as tutorial_router
from app.api.routes.explore import router as explore_router
from app.api.routes.community import router as community_router
from app.api.routes.uploads import router as uploads_router

api_router = APIRouter()

api_router.include_router(
    health_router,
    tags=["Health"]
)

api_router.include_router(
    users_router,
    prefix="/users",
    tags=["Users"]
)

api_router.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

api_router.include_router(
    categories_router,
    prefix="/categories",
    tags=["Categories"]
)

api_router.include_router(
    article_router,
    prefix="/articles",
    tags=["Articles"]
)

api_router.include_router(
    course_router,
    prefix="/courses",
    tags=["Courses"]
)
api_router.include_router(
    enrollment_router,
    prefix="/enrollments",
    tags=["Enrollments"]
)
api_router.include_router(
    chapter_router,
    tags=["Chapters"]
)
api_router.include_router(
    lesson_router,
    tags=["Lessons"]
)
api_router.include_router(
    quiz_router,
    tags=["Quizzes"]
)
api_router.include_router(
    career_router,
    prefix="/careers",
    tags=["Careers"]
)
api_router.include_router(extra_features_router)
api_router.include_router(visitors_router)
api_router.include_router(explore_router)
api_router.include_router(community_router)
api_router.include_router(
    tutorial_router,
    prefix="/tutorials",
    tags=["Tutorials"],
)

api_router.include_router(
    uploads_router,
    prefix="/uploads",
    tags=["Uploads"],
)
