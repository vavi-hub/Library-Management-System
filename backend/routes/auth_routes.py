import secrets

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)

from backend.extensions import db
from backend.model.user import User
from backend.model.member import Member

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json() or {}

    required_fields = [
        "username",
        "email",
        "password",
        "name",
        "member_type"
    ]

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

    if data["member_type"] not in ["Student", "Teacher"]:
        return jsonify({
            "success": False,
            "message": "Invalid member type"
        }), 400

    existing_user = User.query.filter(
        (User.username == data["username"]) |
        (User.email == data["email"])
    ).first()

    if existing_user:
        return jsonify({
            "success": False,
            "message": "Username or email already exists"
        }), 409

    existing_member = Member.query.filter_by(
        email=data["email"]
    ).first()

    if existing_member:
        return jsonify({
            "success": False,
            "message": "Member email already exists"
        }), 409

    try:
        member = Member(
            member_code=f"MEM-{secrets.token_hex(4).upper()}",
            name=data["name"],
            age=data.get("age"),
            contact=data.get("contact"),
            email=data["email"],
            member_type=data["member_type"]
        )

        db.session.add(member)
        db.session.flush()

        user = User(
            username=data["username"],
            email=data["email"],
            role="member",
            member_id=member.member_id
        )

        user.set_password(data["password"])

        db.session.add(user)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Registration successful",
            "member_id": member.member_id
        }), 201

    except Exception as e:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Registration failed",
            "error": str(e)
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json() or {}

    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({
            "success": False,
            "message": "Username and password are required"
        }), 400

    user = User.query.filter_by(username=username).first()

    if not user or not user.check_password(password):
        return jsonify({
            "success": False,
            "message": "Invalid username or password"
        }), 401

    access_token = create_access_token(
        identity=str(user.user_id),
        additional_claims={
            "role": user.role
        }
    )

    return jsonify({
        "success": True,
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "user_id": user.user_id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({
            "success": False,
            "message": "User not found"
        }), 404

    return jsonify({
        "success": True,
        "user": {
            "user_id": user.user_id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "member_id": user.member_id,
            "librarian_id": user.librarian_id
        }
    }), 200