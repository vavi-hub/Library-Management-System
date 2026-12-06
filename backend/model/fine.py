from backend.extensions import db


class Fine(db.Model):

    __tablename__ = "fines"

    fine_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    borrowing_id = db.Column(
        db.Integer,
        db.ForeignKey("borrowings.borrowing_id"),
        unique=True,
        nullable=False
    )

    fine_amount = db.Column(
        db.Numeric(10, 2),
        nullable=False,
        default=0.00
    )

    payment_status = db.Column(
        db.Enum("Pending", "Paid"),
        default="Pending"
    )

    borrowing = db.relationship(
        "Borrowing",
        back_populates="fine"
    )

    __table_args__ = (
        db.CheckConstraint(
            "fine_amount >= 0",
            name="check_fine_amount"
        ),
    )