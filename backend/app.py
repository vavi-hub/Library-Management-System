from flask import Flask, jsonify
from flask_cors import CORS

from backend.config import Config
from backend.extensions import db, jwt

# Import all models
from backend.model import *

# Import all blueprints
from backend.routes import (
    auth_bp,
    admin_bp,
    librarian_bp,
    member_bp
)


def create_app():

    app = Flask(__name__)

    # Configuration
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)

    # React frontend connection
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173"
                ]
            }
        }
    )

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(librarian_bp)
    app.register_blueprint(member_bp)

    # Home route
    @app.route("/")
    def home():

        return jsonify({
            "success": True,
            "message": "Library Management System API is running"
        }), 200

    # Health check
    @app.route("/health")
    def health():

        return jsonify({
            "success": True,
            "message": "Backend is healthy"
        }), 200

    return app


app = create_app()


if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )