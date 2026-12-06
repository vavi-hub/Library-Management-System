from backend.extensions import db


class Librarian(db.Model):

    __tablename__ = "librarians"

    librarian_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    librarian_code = db.Column(
        db.String(20),
        unique=True,
        nullable=False
    )

    name = db.Column(db.String(100), nullable=False)

    contact = db.Column(db.String(15))

    email = db.Column(db.String(100), unique=True)

    user = db.relationship(
        "User",
        back_populates="librarian",
        uselist=False
    )

    borrowings = db.relationship(
        "Borrowing",
        back_populates="librarian"
    )

    def __repr__(self):
        return f"<Librarian {self.name}>"