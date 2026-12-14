from sqlalchemy import text
from app.db.session import engine

conn = engine.connect()

result = conn.execute(
    text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')")
)

print("Users table exists:", result.scalar())

print("\nUsers table columns:")

columns = conn.execute(
    text("""
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'users'
        ORDER BY ordinal_position
    """)
)

for column in columns:
    print(column)

conn.close()