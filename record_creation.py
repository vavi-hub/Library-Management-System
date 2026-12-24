from dotenv import load_dotenv
import mysql.connector
import os
import random
import uuid
from datetime import date, timedelta

load_dotenv()

# =========================================
# DATABASE CONFIGURATION
# =========================================

DB_CONFIG = {
    "host": "localhost",
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": "library_management"
}

BATCH_SIZE = 10000
random.seed(42)
RUN_ID = uuid.uuid4().hex[:4]

# =========================================
# RECORD COUNTS
# =========================================

COUNTS = {
    "members": 20_000,
    "librarians": 100,
    "categories": 50,
    "authors": 10_000,
    "books": 20_000,
    "book_authors": 20_000,
    "book_copies": 20_000,
    "borrowings": 20_000,
    "fines": 5_000
}

# =========================================
# DATABASE HELPERS
# =========================================

conn = mysql.connector.connect(**DB_CONFIG)
cursor = conn.cursor()

def next_id(table, column):
    cursor.execute(
        f"SELECT COALESCE(MAX({column}), 0) + 1 FROM {table}"
    )
    return cursor.fetchone()[0]


def insert_batches(sql, rows, total, table_name):
    batch = []
    inserted = 0

    for row in rows:
        batch.append(row)

        if len(batch) >= BATCH_SIZE:
            cursor.executemany(sql, batch)
            conn.commit()

            inserted += len(batch)
            print(f"{table_name}: {inserted:,} / {total:,}")

            batch.clear()

    if batch:
        cursor.executemany(sql, batch)
        conn.commit()
        inserted += len(batch)

    print(f"{table_name}: COMPLETED ({inserted:,})")


# =========================================
# 1. MEMBERS
# =========================================

print("\nGenerating members...")

member_start = next_id("members", "member_id")

def generate_members():
    for i in range(COUNTS["members"]):
        yield (
            member_start + i,
            f"TEST-MEM-{RUN_ID}-{i:07d}",
            f"Test Member {i:07d}",
            random.randint(18, 65),
            f"{random.randint(6000000000, 9999999999)}",
            f"member-{RUN_ID}-{i}@test-library.com",
            random.choice(["Student", "Teacher"])
        )

insert_batches(
    """INSERT INTO members
    (member_id, member_code, name, age, contact, email, member_type)
    VALUES (%s,%s,%s,%s,%s,%s,%s)""",
    generate_members(),
    COUNTS["members"],
    "members"
)


# =========================================
# 2. LIBRARIANS
# =========================================

print("\nGenerating librarians...")

librarian_start = next_id("librarians", "librarian_id")

def generate_librarians():
    for i in range(COUNTS["librarians"]):
        yield (
            librarian_start + i,
            f"TEST-LIB-{RUN_ID}-{i:07d}",
            f"Test Librarian {i}",
            f"{random.randint(6000000000, 9999999999)}",
            f"librarian-{RUN_ID}-{i}@test-library.com"
        )

insert_batches(
    """INSERT INTO librarians
    (librarian_id, librarian_code, name, contact, email)
    VALUES (%s,%s,%s,%s,%s)""",
    generate_librarians(),
    COUNTS["librarians"],
    "librarians"
)


# =========================================
# 3. CATEGORIES
# =========================================

print("\nGenerating categories...")

category_start = next_id("categories", "category_id")

def generate_categories():
    for i in range(COUNTS["categories"]):
        yield (
            category_start + i,
            f"TEST-CAT-{RUN_ID}-{i:07d}"
        )

insert_batches(
    """INSERT INTO categories (category_id, category_name)
    VALUES (%s,%s)""",
    generate_categories(),
    COUNTS["categories"],
    "categories"
)


# =========================================
# 4. AUTHORS
# =========================================

print("\nGenerating authors...")

author_start = next_id("authors", "author_id")

def generate_authors():
    for i in range(COUNTS["authors"]):
        yield (
            author_start + i,
            f"Test Author-{RUN_ID}-{i:07d}"
        )

insert_batches(
    """INSERT INTO authors (author_id, author_name)
    VALUES (%s,%s)""",
    generate_authors(),
    COUNTS["authors"],
    "authors"
)


# =========================================
# 5. BOOKS
# =========================================

print("\nGenerating books...")

book_start = next_id("books", "book_id")

def generate_books():
    for i in range(COUNTS["books"]):
        yield (
            book_start + i,
            f"TEST-BOOK-{RUN_ID}-{i:07d}",
            f"Test Library Book {i:07d}",
            category_start + (i % COUNTS["categories"]),
            random.randint(1980, 2026)
        )

insert_batches(
    """INSERT INTO books
    (book_id, book_code, title, category_id, publication_year)
    VALUES (%s,%s,%s,%s,%s)""",
    generate_books(),
    COUNTS["books"],
    "books"
)


# =========================================
# 6. BOOK AUTHORS
# =========================================

print("\nGenerating book_authors...")

def generate_book_authors():
    for i in range(COUNTS["book_authors"]):
        yield (
            book_start + i,
            author_start + (i % COUNTS["authors"])
        )

insert_batches(
    """INSERT INTO book_authors (book_id, author_id)
    VALUES (%s,%s)""",
    generate_book_authors(),
    COUNTS["book_authors"],
    "book_authors"
)


# =========================================
# 7. BOOK COPIES
# =========================================

print("\nGenerating book_copies...")

copy_start = next_id("book_copies", "copy_id")

def generate_copies():
    for i in range(COUNTS["book_copies"]):
        yield (
            copy_start + i,
            book_start + (i % COUNTS["books"]),
            f"TEST-COPY-{RUN_ID}-{i:07d}",
            random.choice(["Available", "Unavailable"])
        )

insert_batches(
    """INSERT INTO book_copies
    (copy_id, book_id, barcode, copy_status)
    VALUES (%s,%s,%s,%s)""",
    generate_copies(),
    COUNTS["book_copies"],
    "book_copies"
)


# =========================================
# 8. BORROWINGS
# =========================================

print("\nGenerating borrowings...")

borrowing_start = next_id("borrowings", "borrowing_id")

base_date = date(2024, 1, 1)

def generate_borrowings():
    for i in range(COUNTS["borrowings"]):

        checkout = base_date + timedelta(
            days=random.randint(0, 1000)
        )

        due = checkout + timedelta(days=14)

        if random.random() < 0.30:
            returned = None
        else:
            returned = checkout + timedelta(
                days=random.randint(1, 30)
            )

        yield (
            borrowing_start + i,
            member_start + random.randrange(COUNTS["members"]),
            copy_start + random.randrange(COUNTS["book_copies"]),
            librarian_start + random.randrange(COUNTS["librarians"]),
            checkout,
            due,
            returned
        )

insert_batches(
    """INSERT INTO borrowings
    (borrowing_id, member_id, copy_id, librarian_id,
     checkout_date, due_date, return_date)
    VALUES (%s,%s,%s,%s,%s,%s,%s)""",
    generate_borrowings(),
    COUNTS["borrowings"],
    "borrowings"
)


# =========================================
# 9. FINES
# =========================================

print("\nGenerating fines...")

fine_start = next_id("fines", "fine_id")

def generate_fines():
    for i in range(COUNTS["fines"]):
        yield (
            fine_start + i,
            borrowing_start + i,
            round(random.uniform(10, 1000), 2),
            random.choice(["Pending", "Paid"])
        )

insert_batches(
    """INSERT INTO fines
    (fine_id, borrowing_id, fine_amount, payment_status)
    VALUES (%s,%s,%s,%s)""",
    generate_fines(),
    COUNTS["fines"],
    "fines"
)


# =========================================
# 10. VERIFY RECORD COUNTS
# =========================================

print("\n========== FINAL RECORD COUNTS ==========")

tables = [
    "members",
    "librarians",
    "categories",
    "authors",
    "books",
    "book_authors",
    "book_copies",
    "borrowings",
    "fines"
]

for table in tables:
    cursor.execute(f"SELECT COUNT(*) FROM {table}")
    count = cursor.fetchone()[0]
    print(f"{table:20s} : {count:,}")

cursor.close()
conn.close()

print("\nALL TEST DATA GENERATED SUCCESSFULLY!")