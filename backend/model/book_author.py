from backend.extensions import db


class BookAuthor(db.Model):

    __tablename__ = "book_authors"

    book_id = db.Column(
        db.Integer,
        db.ForeignKey("books.book_id"),
        primary_key=True
    )

    author_id = db.Column(
        db.Integer,
        db.ForeignKey("authors.author_id"),
        primary_key=True
    )

    book = db.relationship(
        "Book",
        back_populates="authors"
    )

    author = db.relationship(
        "Author",
        back_populates="books"
    )