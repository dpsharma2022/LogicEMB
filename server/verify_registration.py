from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import verify_password

db = SessionLocal()

try:
    user = db.scalar(
        select(User).where(
            User.email == "testuser101@example.com"
        )
    )

    if user:
        print("User found in database:", True)
        print("Password stored as hash:", user.hashed_password != "TestPass123!")
        print(
            "Password verification successful:",
            verify_password("TestPass123!", user.hashed_password)
        )
        print(
            "Wrong password rejected:",
            not verify_password("WrongPassword123!", user.hashed_password)
        )
    else:
        print("User not found")

finally:
    db.close()