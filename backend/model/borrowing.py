from backend.extensions import db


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

    checkout_date = db.Column(db.Date, nullable=False)

    due_date = db.Column(db.Date, nullable=False)

    return_date = db.Column(db.Date, nullable=True)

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

    __table_args__ = (
        db.CheckConstraint(
            "due_date >= checkout_date",
            name="check_due_date"
        ),
        db.CheckConstraint(
            "return_date IS NULL OR return_date >= checkout_date",
            name="check_return_date"
        ),
    )

    @property
    def status(self):

        from datetime import date

        if self.return_date:
            return "Returned"

        if self.due_date < date.today():
            return "Overdue"

        return "Borrowed"