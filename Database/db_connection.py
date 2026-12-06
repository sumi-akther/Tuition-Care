"""
Database Connection Helper for Tuition Care (MySQL + Python Flask).

Uses environment variables for database credentials so no real passwords
or sensitive credentials are stored in source code.

Prerequisites:
    pip install mysql-connector-python
"""

import os
import mysql.connector
from mysql.connector import Error


def get_db_connection():
    """
    Create and return a reusable MySQL database connection.

    Reads connection settings from environment variables with standard
    local XAMPP MySQL defaults for development convenience.

    Returns:
        mysql.connector.connection.MySQLConnection or None if connection fails.
    """
    try:
        connection = mysql.connector.connect(
            host=os.environ.get("DB_HOST", "localhost"),
            port=int(os.environ.get("DB_PORT", 3306)),
            user=os.environ.get("DB_USER", "root"),
            password=os.environ.get("DB_PASSWORD", ""),
            database=os.environ.get("DB_NAME", "tuition_care"),
        )

        if connection.is_connected():
            return connection

    except Error as err:
        print(f"Database connection error: {err}")
    except ValueError as err:
        print(f"Invalid database configuration value: {err}")

    return None


def close_db_connection(connection, cursor=None):
    """
    Safely close an open database cursor and connection.
    """
    if cursor is not None:
        try:
            cursor.close()
        except Error as err:
            print(f"Error closing cursor: {err}")

    if connection is not None and connection.is_connected():
        try:
            connection.close()
        except Error as err:
            print(f"Error closing connection: {err}")


if __name__ == "__main__":
    # Quick standalone test to verify MySQL connectivity
    conn = get_db_connection()
    if conn is not None:
        print("Successfully connected to the 'tuition_care' MySQL database.")
        close_db_connection(conn)
    else:
        print("Failed to connect to the 'tuition_care' MySQL database.")
