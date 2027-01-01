from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_admin_user, get_current_user
from app.core.permissions import require_permission
from app.db.session import get_db
from app.models.community import CommunityPost, CommunityReply
from app.models.user import User

router = APIRouter(prefix="/community", tags=["Community"])


class PostCreate(BaseModel):
    category: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=5, max_length=180)
    content: str = Field(min_length=10, max_length=10000)


class ReplyCreate(BaseModel):
    content: str = Field(min_length=2, max_length=5000)


def post_payload(post: CommunityPost, include_pending: bool = False):
    return {
        "id": post.id,
        "category": post.category,
        "title": post.title,
        "content": post.content,
        "author": post.user.full_name,
        "created_at": post.created_at,
        "is_approved": post.is_approved,
        "replies": [
            {"id": reply.id, "content": reply.content, "author": reply.user.full_name, "created_at": reply.created_at, "is_approved": reply.is_approved}
            for reply in post.replies if include_pending or reply.is_approved
        ],
    }


@router.get("/discussions")
def discussions(db: Session = Depends(get_db), category: str | None = None, limit: int = Query(50, ge=1, le=100)):
    query = select(CommunityPost).options(selectinload(CommunityPost.user), selectinload(CommunityPost.replies).selectinload(CommunityReply.user)).where(CommunityPost.is_approved.is_(True)).order_by(CommunityPost.created_at.desc()).limit(limit)
    if category:
        query = query.where(CommunityPost.category == category)
    return [post_payload(post) for post in db.scalars(query).all()]


@router.post("/discussions", status_code=201)
def create_discussion(payload: PostCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    post = CommunityPost(user_id=user.id, **payload.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)
    return {"id": post.id, "message": "Your discussion was submitted for review."}


@router.post("/discussions/{post_id}/replies", status_code=201)
def create_reply(post_id: int, payload: ReplyCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    post = db.get(CommunityPost, post_id)
    if not post or not post.is_approved:
        raise HTTPException(status_code=404, detail="Discussion not found")
    reply = CommunityReply(post_id=post_id, user_id=user.id, content=payload.content)
    db.add(reply)
    db.commit()
    return {"message": "Your reply was submitted for review."}


@router.get("/admin/moderation", dependencies=[Depends(require_permission("community", "read"))])
def moderation_queue(db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    posts = db.scalars(select(CommunityPost).options(selectinload(CommunityPost.user), selectinload(CommunityPost.replies).selectinload(CommunityReply.user)).order_by(CommunityPost.created_at.desc()).limit(200)).all()
    return {"posts": [post_payload(post, include_pending=True) for post in posts], "pending_reply_ids": [reply.id for post in posts for reply in post.replies if not reply.is_approved]}


@router.patch("/admin/discussions/{post_id}/approve", dependencies=[Depends(require_permission("community", "edit"))])
def approve_discussion(post_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    post = db.get(CommunityPost, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Discussion not found")
    post.is_approved = True
    db.commit()
    return {"success": True}


@router.patch("/admin/replies/{reply_id}/approve", dependencies=[Depends(require_permission("community", "edit"))])
def approve_reply(reply_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    reply = db.get(CommunityReply, reply_id)
    if not reply:
        raise HTTPException(status_code=404, detail="Reply not found")
    reply.is_approved = True
    db.commit()
    return {"success": True}


@router.delete("/admin/discussions/{post_id}", status_code=204, dependencies=[Depends(require_permission("community", "delete"))])
def delete_discussion(post_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    post = db.get(CommunityPost, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Discussion not found")
    db.delete(post)
    db.commit()


@router.delete("/admin/replies/{reply_id}", status_code=204, dependencies=[Depends(require_permission("community", "delete"))])
def delete_reply(reply_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    reply = db.get(CommunityReply, reply_id)
    if not reply:
        raise HTTPException(status_code=404, detail="Reply not found")
    db.delete(reply)
    db.commit()
