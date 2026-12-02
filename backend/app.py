from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import sqlite3
import os
import joblib
import pandas as pd

app = Flask(__name__)

app.config['SECRET_KEY'] = os.environ.get(
    'SECRET_KEY',
    'dev-only-change-this-secret-key'
)
# DATABASE CONFIGURATION

DATABASE = "users.db"

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


initialize_database()

# LOGIN REQUIRED DECORATOR

def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):

        if 'user_id' not in session:
            return jsonify({
                "error": "Please login to continue"
            }), 401

        return function(*args, **kwargs)

    return wrapper


app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]
)

# Load trained machine learning models
heart_model = joblib.load("heart_disease_model.pkl")
diabetes_model = joblib.load("diabetes_model.pkl")
breast_model = joblib.load("breast_cancer_model.pkl")

# Heart Disease features
HEART_FEATURES = [
    "age", "sex", "cp", "trestbps", "chol",
    "fbs", "restecg", "thalach", "exang",
    "oldpeak", "slope", "ca", "thal"
]

# Diabetes features
DIABETES_FEATURES = [
    "Pregnancies",
    "Glucose",
    "BloodPressure",
    "SkinThickness",
    "Insulin",
    "BMI",
    "DiabetesPedigreeFunction",
    "Age"
]
# Breast Cancer features
BREAST_FIELDS = [
    "radius", "texture", "perimeter", "area",
    "smoothness", "compactness", "concavity",
    "concave_points", "symmetry", "fractal_dimension"
]

BREAST_FEATURES = [
    f"{kind}_{field}"
    for kind in ["mean", "se", "worst"]
    for field in BREAST_FIELDS
]

# USER REGISTRATION API

@app.route("/api/register", methods=["POST"])
def register():

    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid input"}), 400

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({
                "error": "All fields are required"
            }), 400

        if len(password) < 8:
            return jsonify({
                "error": "Password must contain at least 8 characters"
            }), 400

        connection = get_db_connection()

        try:
            connection.execute(
                """
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
                """,
                (
                    name,
                    email,
                    generate_password_hash(password)
                )
            )
            connection.commit()

        except sqlite3.IntegrityError:
            return jsonify({
                "error": "Email address is already registered"
            }), 409

        finally:
            connection.close()

        return jsonify({
            "message": "Registration successful. Please login."
        }), 201

    except Exception:
        app.logger.exception("Registration failed")
        return jsonify({
            "error": "Registration could not be completed"
        }), 500

# USER LOGIN API

@app.route("/api/login", methods=["POST"])
def login():

    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid input"}), 400

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "error": "Email and password are required"
            }), 400

        connection = get_db_connection()

        try:
            user = connection.execute(
                "SELECT * FROM users WHERE email = ?",
                (email,)
            ).fetchone()
        finally:
            connection.close()

        if user is None or not check_password_hash(
            user["password"], password
        ):
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        session.clear()
        session["user_id"] = user["id"]
        session["user_name"] = user["name"]

        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception:
        app.logger.exception("Login failed")
        return jsonify({
            "error": "Login could not be completed"
        }), 500

# CHECK AUTHENTICATION STATUS

@app.route("/api/me", methods=["GET"])
def current_user():

    if "user_id" not in session:
        return jsonify({
            "authenticated": False
        }), 401

    return jsonify({
        "authenticated": True,
        "user": {
            "id": session["user_id"],
            "name": session["user_name"]
        }
    }), 200


# USER LOGOUT API

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "message": "Logout successful"
    }), 200



# HOME ROUTE
@app.route("/")
def home():
    return jsonify({
        "message": "MediPredict AI Backend is running!",
        "status": "success"
    })


# BACKEND HEALTH CHECK
@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "project": "MediPredict AI",
        "models": [
    "Heart Disease",
    "Diabetes",
    "Breast Cancer"
]
    })


# HEART DISEASE PREDICTION
@app.route("/api/heart/predict", methods=["POST"])
@login_required
def predict_heart():
    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON input"}), 400

        missing = [f for f in HEART_FEATURES if f not in data]

        if missing:
            return jsonify({
                "error": "Missing required features",
                "missing_features": missing
            }), 400

        input_data = pd.DataFrame(
            [[float(data[f]) for f in HEART_FEATURES]],
            columns=HEART_FEATURES
        )

        prediction = int(heart_model.predict(input_data)[0])
        probabilities = heart_model.predict_proba(input_data)[0]

        return jsonify({
            "prediction": prediction,
            "result": (
                "Higher model-estimated risk"
                if prediction == 1
                else "Lower model-estimated risk"
            ),
            "class_probabilities": {
                "class_0": round(float(probabilities[0]), 4),
                "class_1": round(float(probabilities[1]), 4)
            },
            "disclaimer": (
                "Educational model output only; "
                "not a medical diagnosis."
            )
        })

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid numeric feature values"
        }), 400

    except Exception:
        app.logger.exception("Heart prediction failed")
        return jsonify({
            "error": "Heart prediction could not be completed"
        }), 500


# DIABETES PREDICTION
@app.route("/api/diabetes/predict", methods=["POST"])
@login_required
def predict_diabetes():
    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON input"}), 400

        missing = [f for f in DIABETES_FEATURES if f not in data]

        if missing:
            return jsonify({
                "error": "Missing required features",
                "missing_features": missing
            }), 400

        # Convert input values into numeric format
        input_data = pd.DataFrame(
            [[float(data[f]) for f in DIABETES_FEATURES]],
            columns=DIABETES_FEATURES
        )

        # Handle zero measurements consistently
        # with the Diabetes model training process
        zero_columns = [
            "Glucose",
            "BloodPressure",
            "SkinThickness",
            "Insulin",
            "BMI"
        ]

        input_data[zero_columns] = input_data[zero_columns].replace(
            0, float("nan")
        )

        # Generate prediction
        prediction = int(diabetes_model.predict(input_data)[0])
        probabilities = diabetes_model.predict_proba(input_data)[0]

        return jsonify({
            "prediction": prediction,
            "result": (
                "Diabetes model returned a positive classification"
                if prediction == 1
                else "Diabetes model returned a negative classification"
            ),
            "class_probabilities": {
                "class_0": round(float(probabilities[0]), 4),
                "class_1": round(float(probabilities[1]), 4)
            },
            "disclaimer": (
                "Educational model output only; "
                "not a medical diagnosis."
            )
        })

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid numeric feature values"
        }), 400

    except Exception:
        app.logger.exception("Diabetes prediction failed")
        return jsonify({
            "error": "Diabetes prediction could not be completed"
        }), 500
# BREAST CANCER PREDICTION
@app.route("/api/breast-cancer/predict", methods=["POST"])
@login_required
def predict_breast_cancer():
    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON input"}), 400

        missing = [f for f in BREAST_FEATURES if f not in data]

        if missing:
            return jsonify({
                "error": "Missing required features",
                "missing_features": missing
            }), 400

        input_data = pd.DataFrame(
            [[float(data[f]) for f in BREAST_FEATURES]],
            columns=BREAST_FEATURES
        )

        prediction = int(breast_model.predict(input_data)[0])
        probabilities = breast_model.predict_proba(input_data)[0]

        return jsonify({
            "prediction": prediction,
            "result": (
                "Malignant classification"
                if prediction == 0
                else "Benign classification"
            ),
            "class_probabilities": {
                "malignant": round(float(probabilities[0]), 4),
                "benign": round(float(probabilities[1]), 4)
            },
            "disclaimer": (
                "Educational model output only; "
                "not a medical diagnosis."
            )
        })

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid numeric feature values"
        }), 400

    except Exception:
        app.logger.exception("Breast cancer prediction failed")
        return jsonify({
            "error": "Breast cancer prediction could not be completed"
        }), 500

# START FLASK SERVER
if __name__ == "__main__":
    app.run(debug=True, port=5000)
