from datetime import date, datetime

from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity

from backend.extensions import db
from backend.model.user import User
from backend.model.member import Member
from backend.model.book import Book
from backend.model.book_copy import BookCopy
from backend.model.borrowing import Borrowing
from backend.model.fine import Fine

from backend.routes.role_required import role_required

librarian_bp = Blueprint(
    "librarian",
    __name__,
    url_prefix="/api/librarian"
)


# ---------------- DASHBOARD ----------------

@librarian_bp.route("/dashboard", methods=["GET"])
@role_required("librarian")
def dashboard():

    today = date.today()

    return jsonify({
        "success": True,
        "dashboard": {
            "total_books": Book.query.count(),
            "total_members": Member.query.count(),
            "active_borrowings": Borrowing.query.filter_by(
                return_date=None
            ).count(),
            "overdue_borrowings": Borrowing.query.filter(
                Borrowing.return_date.is_(None),
                Borrowing.due_date < today
            ).count()
        }
    }), 200

# ---------------- VIEW MEMBERS ----------------

@librarian_bp.route("/members", methods=["GET"])
@role_required("librarian")
def get_members():

    members = Member.query.order_by(Member.name.asc()).all()

    result = []

    for member in members:
        result.append({
            "member_id": member.member_id,
            "member_code": member.member_code,
            "name": member.name,
            "contact": member.contact,
            "email": member.email,
            "member_type": member.member_type
        })

    return jsonify({
        "success": True,
        "members": result
    }), 200

# ---------------- VIEW BOOKS ----------------

@librarian_bp.route("/books", methods=["GET"])
@role_required("librarian")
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
            ]
        })

    return jsonify({
        "success": True,
        "books": result
    }), 200


# ---------------- ISSUE BOOK ----------------

@librarian_bp.route("/borrow", methods=["POST"])
@role_required("librarian")
def borrow_book():

    data = request.get_json() or {}

    member_id = data.get("member_id")
    copy_id = data.get("copy_id")
    due_date_value = data.get("due_date")

    if not member_id or not copy_id or not due_date_value:
        return jsonify({
            "success": False,
            "message": "member_id, copy_id and due_date are required"
        }), 400

    member = db.session.get(Member, member_id)
    book_copy = db.session.get(BookCopy, copy_id)

    if not member:
        return jsonify({
            "success": False,
            "message": "Member not found"
        }), 404

    if not book_copy:
        return jsonify({
            "success": False,
            "message": "Book copy not found"
        }), 404

    if book_copy.copy_status != "Available":
        return jsonify({
            "success": False,
            "message": "This book copy is not available"
        }), 409

    try:
        due_date = date.fromisoformat(due_date_value)
    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "Invalid due_date. Use YYYY-MM-DD"
        }), 400

    if due_date <= date.today():
        return jsonify({
            "success": False,
            "message": "Due date must be after today"
        }), 400

    # Ensure this copy does not already have an active borrowing.
    active_borrowing = Borrowing.query.filter_by(
        copy_id=copy_id,
        return_date=None
    ).first()

    if active_borrowing:
        return jsonify({
            "success": False,
            "message": "This copy already has an active borrowing"
        }), 409

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user or not user.librarian_id:
        return jsonify({
            "success": False,
            "message": "Librarian profile not found"
        }), 400

    try:
        borrowing = Borrowing(
            member_id=member_id,
            copy_id=copy_id,
            librarian_id=user.librarian_id,
            checkout_date=date.today(),
            due_date=due_date
        )

        book_copy.copy_status = "Unavailable"

        db.session.add(borrowing)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Book issued successfully",
            "borrowing_id": borrowing.borrowing_id
        }), 201

    except Exception as e:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ---------------- RETURN BOOK ----------------

@librarian_bp.route("/return/<int:borrowing_id>", methods=["POST"])
@role_required("librarian")
def return_book(borrowing_id):

    borrowing = db.session.get(Borrowing, borrowing_id)

    if not borrowing:
        return jsonify({
            "success": False,
            "message": "Borrowing record not found"
        }), 404

    if borrowing.return_date is not None:
        return jsonify({
            "success": False,
            "message": "This book has already been returned"
        }), 409

    try:
        today = date.today()
        borrowing.return_date = today

        book_copy = db.session.get(BookCopy, borrowing.copy_id)
        book_copy.copy_status = "Available"

        # Example fine: ₹5 per overdue day.
        overdue_days = max((today - borrowing.due_date).days, 0)
        fine_amount = overdue_days * 5

        if fine_amount > 0:
            fine = Fine(
                borrowing_id=borrowing.borrowing_id,
                fine_amount=fine_amount,
                payment_status="Pending"
            )

            db.session.add(fine)

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Book returned successfully",
            "overdue_days": overdue_days,
            "fine_amount": fine_amount
        }), 200

    except Exception as e:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ---------------- VIEW BORROWINGS ----------------

@librarian_bp.route("/borrowings", methods=["GET"])
@role_required("librarian")
def get_borrowings():

    borrowings = Borrowing.query.order_by(
        Borrowing.checkout_date.desc()
    ).all()

    result = []

    for borrowing in borrowings:
        result.append({
            "borrowing_id": borrowing.borrowing_id,
            "member_id": borrowing.member_id,
            "member_name": borrowing.member.name,
            "copy_id": borrowing.copy_id,
            "book_title": borrowing.copy.book.title,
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


# ---------------- FINES ----------------

@librarian_bp.route("/fines", methods=["GET"])
@role_required("librarian")
def get_fines():

    fines = Fine.query.all()

    result = []

    for fine in fines:
        result.append({
            "fine_id": fine.fine_id,
            "borrowing_id": fine.borrowing_id,
            "member_name": fine.borrowing.member.name,
            "fine_amount": float(fine.fine_amount),
            "payment_status": fine.payment_status
        })

    return jsonify({
        "success": True,
        "fines": result
    }), 200


@librarian_bp.route("/fines/<int:fine_id>/pay", methods=["PUT"])
@role_required("librarian")
def mark_fine_paid(fine_id):

    fine = db.session.get(Fine, fine_id)

    if not fine:
        return jsonify({
            "success": False,
            "message": "Fine not found"
        }), 404

    fine.payment_status = "Paid"
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Fine marked as paid"
    }), 200