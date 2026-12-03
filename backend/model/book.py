from extensions import db


class Book(db.Model):

    __tablename__ = "books"

    book_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    book_code = db.Column(
        db.String(20),
        unique=True,
        nullable=False
    )

    title = db.Column(db.String(150), nullable=False)

    category_id = db.Column(
        db.Integer,
        db.ForeignKey("categories.category_id")
    )

    publication_year = db.Column(db.Integer)

    __table_args__ = (
        db.Index("idx_book_title", "title"),
        db.Index("idx_book_category", "category_id"),
    )

    category = db.relationship(
        "Category",
        back_populates="books"
    )

    authors = db.relationship(
        "Author",
        secondary="book_authors",
        back_populates="books"
    )

    copies = db.relationship(
        "BookCopy",
        back_populates="book"
    )

    def __repr__(self):
        return f"<Book {self.title}>"