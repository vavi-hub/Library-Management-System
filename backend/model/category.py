from backend.extensions import db


class Category(db.Model):

    __tablename__ = "categories"

    category_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    category_name = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    books = db.relationship(
        "Book",
        back_populates="category"
    )

    def __repr__(self):
        return f"<Category {self.category_name}>"