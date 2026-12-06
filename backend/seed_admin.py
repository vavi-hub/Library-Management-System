from backend.app import app
from backend.extensions import db
from backend.model.user import User


def create_admin():

    with app.app_context():

        username = input("Enter admin username: ")
        email = input("Enter admin email: ")
        password = input("Enter admin password: ")

        if len(password) < 8:
            print("Password must contain at least 8 characters.")
            return

        if User.query.filter(
            (User.username == username) |
            (User.email == email)
        ).first():

            print("Username or email already exists.")
            return

        admin = User(
            username=username,
            email=email,
            role="admin"
        )

        admin.set_password(password)

        db.session.add(admin)
        db.session.commit()

        print("Admin account created successfully!")


if __name__ == "__main__":
    create_admin()