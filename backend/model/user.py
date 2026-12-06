from backend.extensions import db
from sqlalchemy import CheckConstraint
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):

    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)

    password_hash = db.Column(db.String(255), nullable=False)

    role = db.Column(db.String(20), nullable=False)

    member_id = db.Column(
        db.Integer,
        db.ForeignKey("members.member_id"),
        unique=True,
        nullable=True
    )

    librarian_id = db.Column(
        db.Integer,
        db.ForeignKey("librarians.librarian_id"),
        unique=True,
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )

    __table_args__ = (
        CheckConstraint(
            "role IN ('admin', 'librarian', 'member')",
            name="check_user_role"
        ),
        CheckConstraint(
            """
            (role = 'admin' AND member_id IS NULL AND librarian_id IS NULL)
            OR
            (role = 'member' AND member_id IS NOT NULL AND librarian_id IS NULL)
            OR
            (role = 'librarian' AND librarian_id IS NOT NULL AND member_id IS NULL)
            """,
            name="check_user_profile"
        ),
    )

    member = db.relationship(
        "Member",
        back_populates="user"
    )

    librarian = db.relationship(
        "Librarian",
        back_populates="user"
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.username}>"