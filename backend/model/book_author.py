from extensions import db


book_authors = db.Table(

    "book_authors",

    db.Column(
        "book_id",
        db.Integer,
        db.ForeignKey("books.book_id"),
        primary_key=True
    ),

    db.Column(
        "author_id",
        db.Integer,
        db.ForeignKey("authors.author_id"),
        primary_key=True
    )

)