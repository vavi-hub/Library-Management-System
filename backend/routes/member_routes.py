from datetime import date

from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity

from backend.extensions import db
from backend.model.user import User
from backend.model.book import Book
from backend.model.book_copy import BookCopy
from backend.model.borrowing import Borrowing
from backend.model.fine import Fine

from backend.routes.role_required import role_required

member_bp = Blueprint(
    "member",
    __name__,
    url_prefix="/api/member"
)


def get_logged_in_member():

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user or not user.member_id:
        return None

    return user.member_id


# ---------------- DASHBOARD ----------------

@member_bp.route("/dashboard", methods=["GET"])
@role_required("member")
def dashboard():

    member_id = get_logged_in_member()

    if not member_id:
        return jsonify({
            "success": False,
            "message": "Member profile not found"
        }), 404

    borrowings = Borrowing.query.filter_by(
        member_id=member_id
    ).all()

    active = [
        b for b in borrowings
        if b.return_date is None
    ]

    overdue = [
        b for b in active
        if b.due_date < date.today()
    ]

    fines = Fine.query.join(Borrowing).filter(
        Borrowing.member_id == member_id
    ).all()

    pending_fines = sum(
        float(f.fine_amount)
        for f in fines
        if f.payment_status == "Pending"
    )

    return jsonify({
        "success": True,
        "dashboard": {
            "total_borrowings": len(borrowings),
            "active_borrowings": len(active),
            "overdue_books": len(overdue),
            "pending_fines": pending_fines
        }
    }), 200


# ---------------- VIEW ALL BOOKS ----------------

@member_bp.route("/books", methods=["GET"])
@role_required("member")
def get_books():

    search = request.args.get("search", "").strip()

    query = Book.query

    if search:
        query = query.filter(Book.title.ilike(f"%{search}%"))

    books = query.all()

    result = []

    for book in books:

        available_copies = BookCopy.query.filter_by(
            book_id=book.book_id,
            copy_status="Available"
        ).count()

        result.append({
            "book_id": book.book_id,
            "book_code": book.book_code,
            "title": book.title,
            "category_id": book.category_id,
            "publication_year": book.publication_year,
            "available_copies": available_copies
        })

    return jsonify({
        "success": True,
        "books": result
    }), 200


# ---------------- VIEW BOOK DETAILS ----------------

@member_bp.route("/books/<int:book_id>", methods=["GET"])
@role_required("member")
def get_book_details(book_id):

    book = db.session.get(Book, book_id)

    if not book:
        return jsonify({
            "success": False,
            "message": "Book not found"
        }), 404

    return jsonify({
        "success": True,
        "book": {
            "book_id": book.book_id,
            "book_code": book.book_code,
            "title": book.title,
            "category_id": book.category_id,
            "publication_year": book.publication_year,
            "authors": [
                ba.author.author_name
                for ba in book.authors
            ],
            "copies": [
                {
                    "copy_id": copy.copy_id,
                    "barcode": copy.barcode,
                    "copy_status": copy.copy_status
                }
                for copy in book.copies
            ]
        }
    }), 200


# ---------------- MY BORROWINGS ----------------

@member_bp.route("/borrowings", methods=["GET"])
@role_required("member")
def get_my_borrowings():

    member_id = get_logged_in_member()

    if not member_id:
        return jsonify({
            "success": False,
            "message": "Member profile not found"
        }), 404

    borrowings = Borrowing.query.filter_by(
        member_id=member_id
    ).order_by(
        Borrowing.checkout_date.desc()
    ).all()

    result = []

    for borrowing in borrowings:
        result.append({
            "borrowing_id": borrowing.borrowing_id,
            "book_title": borrowing.copy.book.title,
            "barcode": borrowing.copy.barcode,
            "checkout_date": borrowing.checkout_date.isoformat(),
            "due_date": borrowing.due_date.isoformat(),
            "return_date": (
                borrowing.return_date.isoformat()
                if borrowing.return_date else None
            ),
            "status": borrowing.status
        })

    return jsonify({
        "success": True,
        "borrowings": result
    }), 200


# ---------------- MY FINES ----------------

@member_bp.route("/fines", methods=["GET"])
@role_required("member")
def get_my_fines():

    member_id = get_logged_in_member()

    if not member_id:
        return jsonify({
            "success": False,
            "message": "Member profile not found"
        }), 404

    fines = Fine.query.join(Borrowing).filter(
        Borrowing.member_id == member_id
    ).all()

    result = []

    for fine in fines:
        result.append({
            "fine_id": fine.fine_id,
            "borrowing_id": fine.borrowing_id,
            "book_title": fine.borrowing.copy.book.title,
            "fine_amount": float(fine.fine_amount),
            "payment_status": fine.payment_status
        })

    return jsonify({
        "success": True,
        "fines": result
    }), 200

# ---------------- MY PROFILE ----------------

@member_bp.route("/profile", methods=["GET"])
@role_required("member")
def get_my_profile():

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user or not user.member:
        return jsonify({
            "success": False,
            "message": "Member profile not found"
        }), 404

    member = user.member

    return jsonify({
        "success": True,
        "profile": {
            "user_id": user.user_id,
            "username": user.username,
            "member_id": member.member_id,
            "member_code": member.member_code,
            "name": member.name,
            "email": member.email,
            "contact": member.contact,
            "age": member.age,
            "member_type": member.member_type,
            "created_at": (
                member.created_at.isoformat()
                if member.created_at else None
            )
        }
    }), 200