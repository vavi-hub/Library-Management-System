from backend.extensions import db


class Member(db.Model):

    __tablename__ = "members"

    member_id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    member_code = db.Column(db.String(20), unique=True, nullable=False)

    name = db.Column(db.String(100), nullable=False)

    age = db.Column(db.Integer)

    contact = db.Column(db.String(15))

    email = db.Column(db.String(100), unique=True)

    member_type = db.Column(
        db.Enum("Student", "Teacher"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()
    )

    user = db.relationship(
        "User",
        back_populates="member",
        uselist=False
    )

    borrowings = db.relationship(
        "Borrowing",
        back_populates="member"
    )

    __table_args__ = (
        db.CheckConstraint(
            "age IS NULL OR age > 0",
            name="check_member_age"
        ),
    )

    def __repr__(self):
        return f"<Member {self.name}>"