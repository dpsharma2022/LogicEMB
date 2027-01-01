"""Regression tests for the admin "No data / Failed to fetch" reports (requests #1 & #2).

Every admin list section must answer with data instead of 404/500.
"""

from app.core.config import settings
from app.models.course import Chapter, Course, Lesson


def _admin(make_user, auth_header, role="super_admin"):
    admin = make_user("admin@example.com", role=role, full_name="Admin")
    return auth_header(admin)


def test_all_admin_sections_answer_successfully(client, make_user, auth_header):
    headers = _admin(make_user, auth_header)

    endpoints = [
        "/api/v1/users/admin/list",
        "/api/v1/courses/admin/all",
        "/api/v1/tutorials/admin/all",
        "/api/v1/categories/admin/all",
        "/api/v1/careers/admin/jobs",
        "/api/v1/community/admin/moderation",
        "/api/v1/courses/admin/enrollment-stats",
        "/api/v1/explore",
    ]

    for endpoint in endpoints:
        response = client.get(endpoint, headers=headers)
        assert response.status_code == 200, f"{endpoint} -> {response.status_code}"


def test_enrollment_stats_endpoint_shape(client, make_user, auth_header):
    headers = _admin(make_user, auth_header)

    response = client.get("/api/v1/courses/admin/enrollment-stats", headers=headers)

    assert response.status_code == 200
    assert response.json() == {"success": True, "data": {"count": 0}}


def test_course_content_endpoint_serializes_orm_nodes(client, make_user, auth_header, db_session):
    """Regression: returning raw ORM rows produced an opaque 500 / 'Failed to fetch'."""
    admin_user = make_user("admin@example.com", role="super_admin")
    headers = auth_header(admin_user)

    course = Course(title="Embedded C", slug="embedded-c", instructor_id=admin_user.id, price=0.0, is_published=True)
    db_session.add(course)
    db_session.commit()

    chapter = Chapter(course_id=course.id, title="Getting Started", order=1, is_published=True)
    db_session.add(chapter)
    db_session.commit()

    lesson = Lesson(chapter_id=chapter.id, title="Toolchain Setup", duration_minutes=12, order=1, is_published=True)
    db_session.add(lesson)
    db_session.commit()

    response = client.get(f"/api/v1/courses/admin/{course.id}/content", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert body["course"]["title"] == "Embedded C"
    assert len(body["chapters"]) == 1
    assert body["chapters"][0]["chapter"]["title"] == "Getting Started"
    assert body["chapters"][0]["lessons"][0]["title"] == "Toolchain Setup"


def test_super_admin_role_is_accepted_where_admin_is(client, make_user, auth_header):
    """The configured admin is now a super_admin — every admin route must keep working."""
    super_admin = make_user(settings.ADMIN_EMAIL, role="super_admin", full_name="Super Admin")

    response = client.get("/api/v1/courses/admin/all", headers=auth_header(super_admin))

    assert response.status_code == 200
