from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.article import Article, ArticleVersion
from app.models.category import Category
from app.schemas.article import ArticleCreate, ArticleUpdate


def get_articles(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Article)
        .order_by(Article.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_article_by_id(db: Session, article_id: int):
    return db.query(Article).filter(Article.id == article_id).first()


def get_article_by_slug(db: Session, slug: str):
    return db.query(Article).filter(Article.slug == slug).first()


def validate_category(db: Session, category_id: int | None):
    if category_id is None:
        return

    category = (
        db.query(Category)
        .filter(
            Category.id == category_id,
            Category.is_active.is_(True)
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )


def create_article(
    db: Session,
    article_data: ArticleCreate,
    author_id: int
):
    if get_article_by_slug(db, article_data.slug):
        raise HTTPException(
            status_code=409,
            detail="Article slug already exists"
        )

    validate_category(db, article_data.category_id)

    article = Article(
        **article_data.model_dump(),
        author_id=author_id
    )

    try:
        db.add(article)
        db.flush()

        initial_version = ArticleVersion(
            article_id=article.id,
            version_number=1,
            content=article.content,
            edited_by=author_id
        )

        db.add(initial_version)

        db.commit()
        db.refresh(article)

        return article

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Article could not be created"
        )


def update_article(
    db: Session,
    article: Article,
    article_data: ArticleUpdate,
    editor_id: int
):
    update_data = article_data.model_dump(exclude_unset=True)

    if "slug" in update_data and update_data["slug"] != article.slug:
        existing = get_article_by_slug(db, update_data["slug"])

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Article slug already exists"
            )

    if "category_id" in update_data:
        validate_category(db, update_data["category_id"])

    content_changed = (
        "content" in update_data
        and update_data["content"] != article.content
    )

    try:
        # Update article fields
        for field, value in update_data.items():
            setattr(article, field, value)

        # Create new version only when content changes
        if content_changed:
            latest_version = (
                db.query(ArticleVersion)
                .filter(ArticleVersion.article_id == article.id)
                .order_by(ArticleVersion.version_number.desc())
                .first()
            )

            next_version_number = (
                latest_version.version_number + 1
                if latest_version
                else 1
            )

            new_version = ArticleVersion(
                article_id=article.id,
                version_number=next_version_number,
                content=article.content,
                edited_by=editor_id
            )

            db.add(new_version)

        db.commit()
        db.refresh(article)

        return article

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Article update failed"
        )


def get_article_versions(db: Session, article_id: int):
    return (
        db.query(ArticleVersion)
        .filter(ArticleVersion.article_id == article_id)
        .order_by(ArticleVersion.version_number.desc())
        .all()
    )


def get_article_version(
    db: Session,
    article_id: int,
    version_number: int
):
    return (
        db.query(ArticleVersion)
        .filter(
            ArticleVersion.article_id == article_id,
            ArticleVersion.version_number == version_number
        )
        .first()
    )


def delete_article(db: Session, article: Article):
    db.delete(article)
    db.commit()