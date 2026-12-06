from backend.extensions import db


class Author(db.Model):

    __tablename__ = "authors"

    #TODO : Make this variable immutable for runtime.
    #TODO : Explore way to generate unique author id for
    # onboarding the author.
    author_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    author_name = db.Column(
        db.String(100),
        nullable=False,
        index=True
    )

    books = db.relationship(
        "BookAuthor",
        back_populates="author",
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Author {self.author_name}>"