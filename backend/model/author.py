from extensions import db


class Author(db.Model):

    __tablename__ = "authors"

    author_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    author_name = db.Column(
        db.String(100),
        nullable=False
    )

    __table_args__ = (
        db.Index("idx_author_name", "author_name"),
    )

    books = db.relationship(
        "Book",
        secondary="book_authors",
        back_populates="authors"
    )

    def __repr__(self):
        return f"<Author {self.author_name}>"