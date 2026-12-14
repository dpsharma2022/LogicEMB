"""add performance indexes

Revision ID: 81a887b7cd4a
Revises: f4095f2739c9
Create Date: 2026-11-24 18:09:49.617535

"""
from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = '81a887b7cd4a'
down_revision: Union[str, Sequence[str], None] = 'f4095f2739c9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index('ix_articles_author_id', 'articles', ['author_id'], unique=False)
    op.create_index('ix_articles_category_id', 'articles', ['category_id'], unique=False)
    op.create_index('ix_bookmarks_article_id', 'bookmarks', ['article_id'], unique=False)
    op.create_index('ix_bookmarks_user_id', 'bookmarks', ['user_id'], unique=False)
    op.create_index('ix_categories_parent_id', 'categories', ['parent_id'], unique=False)
    op.create_index('ix_chapters_course_id', 'chapters', ['course_id'], unique=False)
    op.create_index('ix_comments_article_id', 'comments', ['article_id'], unique=False)
    op.create_index('ix_comments_user_id', 'comments', ['user_id'], unique=False)
    op.create_index('ix_course_reviews_course_id', 'course_reviews', ['course_id'], unique=False)
    op.create_index('ix_courses_category_id', 'courses', ['category_id'], unique=False)
    op.create_index('ix_courses_instructor_id', 'courses', ['instructor_id'], unique=False)
    op.create_index('ix_enrollments_course_id', 'enrollments', ['course_id'], unique=False)
    op.create_index('ix_feedback_user_id', 'feedback', ['user_id'], unique=False)
    op.create_index('ix_lesson_progress_lesson_id', 'lesson_progress', ['lesson_id'], unique=False)
    op.create_index('ix_lessons_chapter_id', 'lessons', ['chapter_id'], unique=False)
    op.create_index('ix_question_options_question_id', 'question_options', ['question_id'], unique=False)
    op.create_index('ix_questions_quiz_id', 'questions', ['quiz_id'], unique=False)
    op.create_index('ix_quizzes_chapter_id', 'quizzes', ['chapter_id'], unique=False)
    op.create_index('ix_quizzes_course_id', 'quizzes', ['course_id'], unique=False)
    op.create_index('ix_resources_lesson_id', 'resources', ['lesson_id'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_resources_lesson_id', table_name='resources')
    op.drop_index('ix_quizzes_course_id', table_name='quizzes')
    op.drop_index('ix_quizzes_chapter_id', table_name='quizzes')
    op.drop_index('ix_questions_quiz_id', table_name='questions')
    op.drop_index('ix_question_options_question_id', table_name='question_options')
    op.drop_index('ix_lessons_chapter_id', table_name='lessons')
    op.drop_index('ix_lesson_progress_lesson_id', table_name='lesson_progress')
    op.drop_index('ix_feedback_user_id', table_name='feedback')
    op.drop_index('ix_enrollments_course_id', table_name='enrollments')
    op.drop_index('ix_courses_instructor_id', table_name='courses')
    op.drop_index('ix_courses_category_id', table_name='courses')
    op.drop_index('ix_course_reviews_course_id', table_name='course_reviews')
    op.drop_index('ix_comments_user_id', table_name='comments')
    op.drop_index('ix_comments_article_id', table_name='comments')
    op.drop_index('ix_chapters_course_id', table_name='chapters')
    op.drop_index('ix_categories_parent_id', table_name='categories')
    op.drop_index('ix_bookmarks_user_id', table_name='bookmarks')
    op.drop_index('ix_bookmarks_article_id', table_name='bookmarks')
    op.drop_index('ix_articles_category_id', table_name='articles')
    op.drop_index('ix_articles_author_id', table_name='articles')