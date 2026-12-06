from flask import Blueprint, request, jsonify

from backend.extensions import db
from backend.model.user import User
from backend.model.member import Member
from backend.model.librarian import Librarian
from backend.model.category import Category
from backend.model.book import Book
from backend.model.author import Author
from backend.model.book_author import BookAuthor
from backend.model.book_copy import BookCopy

from backend.routes.role_required import role_required

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


# ---------------- DASHBOARD ----------------

@admin_bp.route("/dashboard", methods=["GET"])
@role_required("admin")
def dashboard():

    return jsonify({
        "success": True,
        "dashboard": {
            "total_members": Member.query.count(),
            "total_librarians": Librarian.query.count(),
            "total_books": Book.query.count(),
            "total_copies": BookCopy.query.count(),
            "total_categories": Category.query.count()
        }
    }), 200


# ---------------- MEMBERS ----------------

@admin_bp.route("/members", methods=["GET"])
@role_required("admin")
def get_members():

    members = Member.query.all()

    result = []

    for member in members:
        result.append({
            "member_id": member.member_id,
            "member_code": member.member_code,
            "name": member.name,
            "age": member.age,
            "contact": member.contact,
            "email": member.email,
            "member_type": member.member_type
        })

    return jsonify({
        "success": True,
        "members": result
    }), 200


@admin_bp.route("/members/<int:member_id>", methods=["DELETE"])
@role_required("admin")
def delete_member(member_id):

    member = db.session.get(Member, member_id)

    if not member:
        return jsonify({
            "success": False,
            "message": "Member not found"
        }), 404

    try:
        # Prevent deleting a member with borrowing history.
        if member.borrowings:
            return jsonify({
                "success": False,
                "message": "Cannot delete a member with borrowing records"
            }), 409

        if member.user:
            db.session.delete(member.user)

        db.session.delete(member)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Member deleted successfully"
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ---------------- LIBRARIANS ----------------

@admin_bp.route("/librarians", methods=["GET"])
@role_required("admin")
def get_librarians():

    librarians = Librarian.query.all()

    result = []

    for librarian in librarians:
        result.append({
            "librarian_id": librarian.librarian_id,
            "librarian_code": librarian.librarian_code,
            "name": librarian.name,
            "contact": librarian.contact,
            "email": librarian.email
        })

    return jsonify({
        "success": True,
        "librarians": result
    }), 200


@admin_bp.route("/librarians", methods=["POST"])
@role_required("admin")
def create_librarian():

    data = request.get_json() or {}

    required_fields = ["username", "password", "name", "email"]

    for field in required_fields:
        if not data.get(field):
            return jsonify({
                "success": False,
                "message": f"{field} is required"
            }), 400

    if len(data["password"]) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters"
        }), 400

    if User.query.filter(
        (User.username == data["username"]) |
        (User.email == data["email"])
    ).first():
        return jsonify({
            "success": False,
            "message": "Username or email already exists"
        }), 409

    if Librarian.query.filter_by(email=data["email"]).first():
        return jsonify({
            "success": False,
            "message": "Librarian email already exists"
        }), 409

    try:
        librarian = Librarian(
            librarian_code=f"LIB-{__import__('secrets').token_hex(4).upper()}",
            name=data["name"],
            contact=data.get("contact"),
            email=data["email"]
        )

        db.session.add(librarian)
        db.session.flush()

        user = User(
            username=data["username"],
            email=data["email"],
            role="librarian",
            librarian_id=librarian.librarian_id
        )

        user.set_password(data["password"])

        db.session.add(user)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Librarian account created successfully",
            "librarian_id": librarian.librarian_id
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ---------------- CATEGORIES ----------------

@admin_bp.route("/categories", methods=["GET"])
@role_required("admin")
def get_categories():

    categories = Category.query.all()

    return jsonify({
        "success": True,
        "categories": [
            {
                "category_id": c.category_id,
                "category_name": c.category_name
            }
            for c in categories
        ]
    }), 200


@admin_bp.route("/categories", methods=["POST"])
@role_required("admin")
def create_category():

    data = request.get_json() or {}
    category_name = data.get("category_name")

    if not category_name:
        return jsonify({
            "success": False,
            "message": "Category name is required"
        }), 400

    if Category.query.filter_by(category_name=category_name).first():
        return jsonify({
            "success": False,
            "message": "Category already exists"
        }), 409

    category = Category(category_name=category_name)

    db.session.add(category)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Category created successfully",
        "category_id": category.category_id
    }), 201


@admin_bp.route("/categories/<int:category_id>", methods=["PUT"])
@role_required("admin")
def update_category(category_id):

    category = db.session.get(Category, category_id)

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found"
        }), 404

    data = request.get_json() or {}

    category_name = data.get("category_name")

    if not category_name:
        return jsonify({
            "success": False,
            "message": "Category name is required"
        }), 400

    category.category_name = category_name
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Category updated successfully"
    }), 200


@admin_bp.route("/categories/<int:category_id>", methods=["DELETE"])
@role_required("admin")
def delete_category(category_id):

    category = db.session.get(Category, category_id)

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found"
        }), 404

    if category.books:
        return jsonify({
            "success": False,
            "message": "Cannot delete a category that contains books"
        }), 409

    db.session.delete(category)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Category deleted successfully"
    }), 200


# ---------------- BOOKS ----------------

@admin_bp.route("/books", methods=["GET"])
@role_required("admin")
def get_books():

    books = Book.query.all()

    result = []

    for book in books:
        result.append({
            "book_id": book.book_id,
            "book_code": book.book_code,
            "title": book.title,
            "category_id": book.category_id,
            "publication_year": book.publication_year,
            "copies": [
                {
                    "copy_id": copy.copy_id,
                    "barcode": copy.barcode,
                    "copy_status": copy.copy_status
                }
                for copy in book.copies
            ],
            "authors": [
                {
                    "author_id": ba.author.author_id,
                    "author_name": ba.author.author_name
                }
                for ba in book.authors
            ]
        })

    return jsonify({
        "success": True,
        "books": result
    }), 200


@admin_bp.route("/books", methods=["POST"])
@role_required("admin")
def create_book():

    data = request.get_json() or {}

    required_fields = ["book_code", "title", "category_id"]

    for field in required_fields:
        if data.get(field) is None:
            return jsonify({
                "success": False,
                "message": f"{field} is required"
            }), 400

    category = db.session.get(Category, data["category_id"])

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found"
        }), 404

    if Book.query.filter_by(book_code=data["book_code"]).first():
        return jsonify({
            "success": False,
            "message": "Book code already exists"
        }), 409

    try:
        book = Book(
            book_code=data["book_code"],
            title=data["title"],
            category_id=data["category_id"],
            publication_year=data.get("publication_year")
        )

        db.session.add(book)
        db.session.flush()

        for author_id in data.get("author_ids", []):
            author = db.session.get(Author, author_id)

            if not author:
                db.session.rollback()
                return jsonify({
                    "success": False,
                    "message": f"Author {author_id} not found"
                }), 404

            db.session.add(BookAuthor(
                book_id=book.book_id,
                author_id=author_id
            ))

        for barcode in data.get("copies", []):
            db.session.add(BookCopy(
                book_id=book.book_id,
                barcode=barcode,
                copy_status="Available"
            ))

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Book created successfully",
            "book_id": book.book_id
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


@admin_bp.route("/books/<int:book_id>", methods=["PUT"])
@role_required("admin")
def update_book(book_id):

    book = db.session.get(Book, book_id)

    if not book:
        return jsonify({
            "success": False,
            "message": "Book not found"
        }), 404

    data = request.get_json() or {}

    if "title" in data:
        book.title = data["title"]

    if "category_id" in data:
        category = db.session.get(Category, data["category_id"])

        if not category:
            return jsonify({
                "success": False,
                "message": "Category not found"
            }), 404

        book.category_id = data["category_id"]

    if "publication_year" in data:
        book.publication_year = data["publication_year"]

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Book updated successfully"
    }), 200


@admin_bp.route("/books/<int:book_id>", methods=["DELETE"])
@role_required("admin")
def delete_book(book_id):

    book = db.session.get(Book, book_id)

    if not book:
        return jsonify({
            "success": False,
            "message": "Book not found"
        }), 404

    if any(copy.borrowings and any(b.return_date is None for b in copy.borrowings)
           for copy in book.copies):
        return jsonify({
            "success": False,
            "message": "Cannot delete a book with active borrowings"
        }), 409

    if book.copies:
        for copy in book.copies:
            if copy.borrowings:
                return jsonify({
                    "success": False,
                    "message": "Cannot delete a book with borrowing history"
                }), 409

    db.session.delete(book)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Book deleted successfully"
    }), 200


# ---------------- AUTHORS ----------------

@admin_bp.route("/authors", methods=["GET"])
@role_required("admin")
def get_authors():

    authors = Author.query.all()

    return jsonify({
        "success": True,
        "authors": [
            {
                "author_id": a.author_id,
                "author_name": a.author_name
            }
            for a in authors
        ]
    }), 200


@admin_bp.route("/authors", methods=["POST"])
@role_required("admin")
def create_author():

    data = request.get_json() or {}
    author_name = data.get("author_name")

    if not author_name:
        return jsonify({
            "success": False,
            "message": "Author name is required"
        }), 400

    author = Author(author_name=author_name)

    db.session.add(author)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Author created successfully",
        "author_id": author.author_id
    }), 201


@admin_bp.route("/authors/<int:author_id>", methods=["DELETE"])
@role_required("admin")
def delete_author(author_id):

    author = db.session.get(Author, author_id)

    if not author:
        return jsonify({
            "success": False,
            "message": "Author not found"
        }), 404

    if author.books:
        return jsonify({
            "success": False,
            "message": "Remove this author from books before deleting"
        }), 409

    db.session.delete(author)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Author deleted successfully"
    }), 200