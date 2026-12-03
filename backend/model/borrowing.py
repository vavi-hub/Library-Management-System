from extensions import db


class Borrowing(db.Model):

    __tablename__ = "borrowings"

    borrowing_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    member_id = db.Column(
        db.Integer,
        db.ForeignKey("members.member_id"),
        nullable=False
    )

    copy_id = db.Column(
        db.Integer,
        db.ForeignKey("book_copies.copy_id"),
        nullable=False
    )

    librarian_id = db.Column(
        db.Integer,
        db.ForeignKey("librarians.librarian_id")
    )

    checkout_date = db.Column(
        db.Date,
        nullable=False
    )

    due_date = db.Column(
        db.Date,
        nullable=False
    )

    return_date = db.Column(
        db.Date,
        default=None
    )

    __table_args__ = (
        db.CheckConstraint(
            "due_date >= checkout_date"
        ),

        db.CheckConstraint(
            "return_date IS NULL OR return_date >= checkout_date"
        ),

        db.Index("idx_borrowing_member", "member_id"),
        db.Index("idx_borrowing_copy", "copy_id"),
        db.Index("idx_borrowing_due_date", "due_date"),
        db.Index("idx_borrowing_return_date", "return_date"),
    )

    member = db.relationship(
        "Member",
        back_populates="borrowings"
    )

    copy = db.relationship(
        "BookCopy",
        back_populates="borrowings"
    )

    librarian = db.relationship(
        "Librarian",
        back_populates="borrowings"
    )

    fine = db.relationship(
        "Fine",
        back_populates="borrowing",
        uselist=False
    )

    def __repr__(self):
        return f"<Borrowing {self.borrowing_id}>"