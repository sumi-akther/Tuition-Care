
from flask import Flask, request, send_from_directory,session
from werkzeug.security import generate_password_hash
from mysql.connector import IntegrityError
from Database.db_connection import get_db_connection
from werkzeug.security import generate_password_hash, check_password_hash
import os

app = Flask(__name__)
app.secret_key = "tuition-care-project-secret-key"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")

@app.route("/tutor-dashboard.html")
def tutor_dashboard():
    return send_from_directory(BASE_DIR, "tutor-dashboard.html")   

@app.route("/tutor.css")
def tutor_css():
    return send_from_directory(BASE_DIR, "tutor.css")


@app.route("/tutor.js")
def tutor_js():
    return send_from_directory(BASE_DIR, "tutor.js")     


@app.route("/register.html")
@app.route("/register", methods=["GET", "POST"])
def register():

    if request.method == "GET":
        return send_from_directory(BASE_DIR, "register.html")

    name = request.form.get("full_name", "").strip()
    email = request.form.get("email", "").strip()
    phone = request.form.get("phone", "").strip()
    role = request.form.get("role", "").strip()
    password = request.form.get("password", "")
    confirm_password = request.form.get("confirm_password", "")

    if not all([name, email, phone, role, password]):
        return "Please fill in all required fields."

    if role not in ("student", "tutor"):
        return "Invalid account role."

    if password != confirm_password:
        return "Passwords do not match."

    if len(password) < 8:
        return "Password must contain at least 8 characters."

    connection = get_db_connection()

    if connection is None:
        return "Database connection failed."

    cursor = None

    try:
        cursor = connection.cursor()

        hashed_password = generate_password_hash(password)

        cursor.execute(
            """INSERT INTO users (name, email, phone, password, role)
               VALUES (%s, %s, %s, %s, %s)""",
            (name, email, phone, hashed_password, role)
        )

        user_id = cursor.lastrowid

        if role == "student":
            education = request.form.get("education_level", "").strip()

            if not education:
                connection.rollback()
                return "Please select your education level."

            cursor.execute(
                """INSERT INTO students (user_id, class)
                   VALUES (%s, %s)""",
                (user_id, education)
            )

        elif role == "tutor":
            subject = request.form.get("subject", "").strip()
            experience = request.form.get("experience_years", "").strip()
            qualification = request.form.get("qualification", "").strip()

            if not all([subject, experience, qualification]):
                connection.rollback()
                return "Please complete all tutor fields."

            try:
                years = float(experience)
                if years < 0:
                    raise ValueError()
            except ValueError:
                connection.rollback()
                return "Please enter valid teaching experience."

            cursor.execute(
                """INSERT INTO tutors
                   (user_id, qualification, experience)
                   VALUES (%s, %s, %s)""",
                (user_id, qualification, experience)
            )

            tutor_id = cursor.lastrowid

            cursor.execute(
                "INSERT IGNORE INTO subjects (subject_name) VALUES (%s)",
                (subject,)
            )

            cursor.execute(
                "SELECT subject_id FROM subjects WHERE subject_name = %s",
                (subject,)
            )

            subject_row = cursor.fetchone()
            subject_id = subject_row[0]

            cursor.execute(
                """INSERT INTO tutor_subjects (tutor_id, subject_id)
                   VALUES (%s, %s)""",
                (tutor_id, subject_id)
            )

        connection.commit()

        return """
        <h2>Registration Successful!</h2>
        <p>Your Tuition Care account has been created.</p>
        <a href="/login.html">Go to Login</a>
        """

    except IntegrityError:
        connection.rollback()
        return "This email is already registered. Please use another email."

    
    
    except Exception as error:
        connection.rollback()
        print("Registration error:", error)
        return "Registration failed. Please check the terminal."

    finally:
        if cursor:
            cursor.close()
        connection.close()


@app.route("/login", methods=["POST"])
def login():

    email = request.form.get("email", "").strip()
    password = request.form.get("password", "")
    role = request.form.get("role", "").strip()

    if not email or not password or role not in ("student", "tutor", "admin"):
        return "Please enter valid login information."

    connection = get_db_connection()

    if connection is None:
        return "Database connection failed."

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if not user:
            return "Invalid email or password."

        if not check_password_hash(user["password"], password):
            return "Invalid email or password."
            print("Selected role:", role, "| Database role:", user["role"])

        if user["role"] != role:
            return "Please select the correct account type."

        session["user_id"] = user["user_id"]
        session["role"] = user["role"]

        if role == "student":
            return """
            <h2>Student Login Successful!</h2>
            <p>Welcome to Tuition Care.</p>
            <a href="/student-dashboard.html">Go to Student Dashboard</a>
            """

        if role == "tutor":
            return """
            <h2>Tutor Login Successful!</h2>
            <p>Welcome to Tuition Care.</p>
            <a href="/tutor-dashboard.html">Go to Tutor Dashboard</a>
            """

            return """
            <h2>Admin Login Successful!</h2>
            <p>Welcome to Tuition Care.</p>
            <a href="/admin.html">Go to Admin Dashboard</a>
            """
    except Exception as error:
        print("Login error:", error)
        return "Login failed. Please check the terminal."

    finally:
        if cursor:
            cursor.close()
        connection.close()


@app.route("/student-dashboard.html")
def student_dashboard():

    if "user_id" not in session or session.get("role") != "student":
        return "Please log in as a student first."

    return send_from_directory(BASE_DIR, "student-dashboard.html")


@app.route("/api/student/profile")
def student_profile():

    if "user_id" not in session or session.get("role") != "student":
        return {"error": "Please log in first."}, 401

    connection = get_db_connection()

    if connection is None:
        return {"error": "Database connection failed."}, 500

    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                users.user_id,
                users.name,
                users.email,
                users.phone,
                students.class,
                students.institution,
                students.location
            FROM users
            JOIN students ON users.user_id = students.user_id
            WHERE users.user_id = %s
        """, (session["user_id"],))

        student = cursor.fetchone()

        if not student:
            return {"error": "Student profile not found."}, 404

        return student

    finally:
        cursor.close()
        connection.close()


@app.route("/admin.html")
def admin_dashboard():
    if session.get("role") != "admin":
        return "Access denied. Admin login required.", 403

    return send_from_directory(BASE_DIR, "admin_dashboard.html")

@app.route("/admin.css")
def admin_css():
    return send_from_directory(BASE_DIR, "admin.css")


@app.route("/admin.js")
def admin_js():
    return send_from_directory(BASE_DIR, "admin.js")            


@app.route("/api/student/tutors")
def get_tutors():

    if "user_id" not in session or session.get("role") != "student":
        return {"error": "Please log in as a student first."}, 401

    connection = get_db_connection()

    if connection is None:
        return {"error": "Database connection failed."}, 500

    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                tutors.tutor_id AS id,
                users.name,
                tutors.qualification,
                tutors.experience,
                tutors.teaching_mode,
                tutors.location,
                tutors.monthly_fee,
                GROUP_CONCAT(subjects.subject_name SEPARATOR ', ') AS subjects
            FROM tutors
            JOIN users ON tutors.user_id = users.user_id
            LEFT JOIN tutor_subjects
                ON tutors.tutor_id = tutor_subjects.tutor_id
            LEFT JOIN subjects
                ON tutor_subjects.subject_id = subjects.subject_id
            GROUP BY
                tutors.tutor_id,
                users.name,
                tutors.qualification,
                tutors.experience,
                tutors.teaching_mode,
                tutors.location,
                tutors.monthly_fee
        """)

        tutor_list = cursor.fetchall()

        return tutor_list

    except Exception as error:
        print("Tutor API error:", error)
        return {"error": "Could not load tutors."}, 500

    finally:
        cursor.close()
        connection.close()



@app.route("/test-db")
def test_db():

    connection = get_db_connection()

    if connection is None:
        return "Database connection failed!"

    try:
        cursor = connection.cursor()
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        cursor.close()
        return f"Database connected successfully! Tables: {tables}"

    except Exception as error:
        return f"Database error: {error}"

    finally:
        connection.close()


@app.route("/login.html")
@app.route("/register.html")
@app.route("/index.html")
@app.route("/style.css")
@app.route("/script.js")
@app.route("/student.css")
@app.route("/student.js")
def frontend_files():

    filename = request.path.lstrip("/")
    return send_from_directory(BASE_DIR, filename)


@app.route("/api/student/requests", methods=["POST"])
def create_student_request():
    if session.get("role") != "student":
        return {"error": "Please log in as a student"}, 401

    data = request.get_json()
    tutor_id = data.get("tutor_id")
    subject_name = data.get("subject")

    if not tutor_id or not subject_name:
        return {"error": "Tutor and subject are required"}, 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT student_id FROM students WHERE user_id = %s",
            (session["user_id"],)
        )
        student = cursor.fetchone()

        if not student:
            return {"error": "Student profile not found"}, 404

        cursor.execute(
            """
            SELECT subject_id
            FROM subjects
            WHERE subject_name = %s
            """,
            (subject_name,)
        )
        subject = cursor.fetchone()

        if not subject:
            return {"error": "Subject not found"}, 404

        cursor.execute(
            """
            SELECT tutor_id
            FROM tutor_subjects
            WHERE tutor_id = %s AND subject_id = %s
            """,
            (tutor_id, subject["subject_id"])
        )

        if not cursor.fetchone():
            return {"error": "Tutor does not teach this subject"}, 400

        cursor.execute(
            """
            INSERT INTO tutor_requests
            (student_id, tutor_id, subject_id)
            VALUES (%s, %s, %s)
            """,
            (student["student_id"], tutor_id, subject["subject_id"])
        )

        connection.commit()

        return {
            "message": "Tutor request sent successfully",
            "request_id": cursor.lastrowid
        }, 201

    except Exception as error:
        connection.rollback()
        return {"error": str(error)}, 500

    finally:
        cursor.close()
        connection.close()


@app.route("/api/student/requests", methods=["GET"])
def get_student_requests():
    if session.get("role") != "student":
        return {"error": "Please log in as a student"}, 401

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                tr.request_id,
                t.tutor_id,
                u.name AS tutor_name,
                s.subject_name,
                tr.request_date,
                tr.status
            FROM tutor_requests tr
            JOIN students st ON tr.student_id = st.student_id
            JOIN tutors t ON tr.tutor_id = t.tutor_id
            JOIN users u ON t.user_id = u.user_id
            JOIN subjects s ON tr.subject_id = s.subject_id
            WHERE st.user_id = %s
            ORDER BY tr.request_date DESC
        """, (session["user_id"],))

        rows = cursor.fetchall()

        requests_list = []

        for row in rows:
            requests_list.append({
                "id": "REQ-" + str(row["request_id"]),
                "tutorId": row["tutor_id"],
                "tutorName": row["tutor_name"],
                "subject": row["subject_name"],
                "dateSent": row["request_date"].strftime("%Y-%m-%d"),
                "status": row["status"].capitalize()
            })

        return {"requests": requests_list}, 200

    except Exception as error:
        return {"error": str(error)}, 500

    finally:
        cursor.close()
        connection.close()


@app.route("/api/tutor/requests", methods=["GET"])
def get_tutor_requests():
    if session.get("role") != "tutor":
        return {"error": "Please log in as a tutor"}, 401

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                tr.request_id,
                st.student_id,
                u.name AS student_name,
                s.subject_name,
                tr.request_date,
                tr.status
            FROM tutor_requests tr
            JOIN tutors t ON tr.tutor_id = t.tutor_id
            JOIN students st ON tr.student_id = st.student_id
            JOIN users u ON st.user_id = u.user_id
            JOIN subjects s ON tr.subject_id = s.subject_id
            WHERE t.user_id = %s
            ORDER BY tr.request_date DESC
        """, (session["user_id"],))

        rows = cursor.fetchall()

        requests_list = []

        for row in rows:
            requests_list.append({
                "id": row["request_id"],
                "student_id": row["student_id"],
                "student_name": row["student_name"],
                "subject": row["subject_name"],
                "date": row["request_date"].strftime("%Y-%m-%d"),
                "status": row["status"].capitalize()
            })

        return {"requests": requests_list}, 200

    except Exception as error:
        return {"error": str(error)}, 500

    finally:
        cursor.close()
        connection.close()


@app.route("/api/tutor/requests/<int:request_id>/status", methods=["POST"])
def update_tutor_request_status(request_id):
    if session.get("role") != "tutor":
        return {"error": "Please log in as a tutor"}, 401

    data = request.get_json()
    new_status = data.get("status", "").capitalize()

    if new_status not in ["Accepted", "Rejected"]:
        return {"error": "Invalid status"}, 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT tr.request_id
            FROM tutor_requests tr
            JOIN tutors t ON tr.tutor_id = t.tutor_id
            WHERE tr.request_id = %s
            AND t.user_id = %s
        """, (request_id, session["user_id"]))

        if not cursor.fetchone():
            return {"error": "Request not found"}, 404

        cursor.execute("""
            UPDATE tutor_requests
            SET status = %s
            WHERE request_id = %s
        """, (new_status, request_id))

        connection.commit()
        return {"message": "Request status updated"}, 200

    except Exception as error:
        connection.rollback()
        return {"error": str(error)}, 500

    finally:
        cursor.close()
        connection.close()





if __name__ == "__main__":
    app.run(debug=True)

