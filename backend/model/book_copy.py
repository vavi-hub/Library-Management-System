from extensions import db


class BookCopy(db.Model):

    __tablename__ = "book_copies"

    copy_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    book_id = db.Column(
        db.Integer,
        db.ForeignKey("books.book_id"),
        nullable=False
    )

    barcode = db.Column(
        db.String(30),
        unique=True,
        nullable=False
    )

    copy_status = db.Column(
        db.Enum("Available", "Unavailable"),
        default="Available"
    )

    __table_args__ = (
        db.Index("idx_copy_book", "book_id"),
        db.Index("idx_copy_status", "copy_status"),
    )

    book = db.relationship(
        "Book",
        back_populates="copies"
    )

    borrowings = db.relationship(
        "Borrowing",
        back_populates="copy"
    )

    def __repr__(self):
        return f"<BookCopy {self.barcode}>"