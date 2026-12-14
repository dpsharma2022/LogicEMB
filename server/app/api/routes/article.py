from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.article import Article
from app.schemas.article import ArticleCreate, ArticleUpdate, ArticleResponse
from app.schemas.article_version import ArticleVersionResponse
from app.services import article_service

router = APIRouter()


# Public: List published articles
@router.get("/", response_model=list[ArticleResponse])
def list_articles(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return (
        db.query(Article)
        .filter(Article.is_published.is_(True))
        .order_by(Article.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# Public: Get article by ID (published only)
@router.get("/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int, db: Session = Depends(get_db)):
    article = article_service.get_article_by_id(db, article_id)

    if not article or not article.is_published:
        raise HTTPException(status_code=404, detail="Article not found")

    return article


# Authenticated: Create article
@router.post("/", response_model=ArticleResponse, status_code=201)
def create_article(
    article_data: ArticleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return article_service.create_article(
        db,
        article_data,
        author_id=current_user.id,
    )


# Authenticated: Update article (author or admin)
@router.put("/{article_id}", response_model=ArticleResponse)
def update_article(
    article_id: int,
    article_data: ArticleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = article_service.get_article_by_id(db, article_id)

    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    if article.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this article")

    return article_service.update_article(
        db,
        article,
        article_data,
        editor_id=current_user.id,
    )


# Authenticated: Article version history (author or admin)
@router.get("/{article_id}/versions", response_model=list[ArticleVersionResponse])
def list_article_versions(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = article_service.get_article_by_id(db, article_id)

    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    if article.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view article versions")

    return article_service.get_article_versions(db, article_id)


# Authenticated: Get specific version (author or admin)
@router.get(
    "/{article_id}/versions/{version_number}",
    response_model=ArticleVersionResponse,
)
def get_article_version(
    article_id: int,
    version_number: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = article_service.get_article_by_id(db, article_id)

    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    if article.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view article versions")

    version = article_service.get_article_version(
        db,
        article_id,
        version_number,
    )

    if not version:
        raise HTTPException(status_code=404, detail="Article version not found")

    return version


# Authenticated: Delete article (author or admin)
@router.delete("/{article_id}", status_code=204)
def delete_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    article = article_service.get_article_by_id(db, article_id)

    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    if article.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this article")

    article_service.delete_article(db, article)
    return None