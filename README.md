<div align="center">
 
# 📚 Library Management System
 
**A Python-based system that models core library operations: books, members, copies, borrowing, due dates and fines.**
 
![Status](https://img.shields.io/badge/status-in%20progress-orange?style=for-the-badge)
![Python](https://img.shields.io/badge/python-3.14%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)
![MySQL](https://img.shields.io/badge/database-MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![uv](https://img.shields.io/badge/runner-uv-6E56CF?style=for-the-badge)
![OOP](https://img.shields.io/badge/design-OOP-success?style=for-the-badge)
 
[Overview](#-project-overview) •
[Features](#-features-and-scope) •
[Architecture](#-system-design) •
[Database](#-database-design) •
[Getting Started](#-getting-started) •
[Roadmap](#-frontend-roadmap)
 
</div>
 
---
 
> [!NOTE]
> **Project status: In Progress.**
> The SQL schema and the Python project exist today. The frontend and its integration with the backend are planned work. This README clearly separates what exists from what is planned.
 
## 📖 Table of Contents
 
- [Project Overview](#-project-overview)
- [Features and Scope](#-features-and-scope)
- [Technology Stack](#-technology-stack)
- [OOP Concepts](#-object-oriented-programming-concepts)
- [System Design](#-system-design)
- [Database Design](#-database-design)
- [Backend API Documentation](#-backend-api-documentation)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
- [Database Setup](#-database-setup)
- [Running the Application](#-running-the-application)
- [Frontend Roadmap](#-frontend-roadmap)
- [Validation and Constraints](#-validation-and-constraints)
- [Contributing](#-contributing)
- [Author](#-author)
- [License](#-license)
 
---
 
## 🎯 Project Overview
 
The Library Management System supports the day-to-day operations of a library through a structured software application.
 
The data model **separates books from physical copies**. This makes it possible to:
 
- represent multiple copies of the same title,
- track the availability of each copy independently,
- keep a full borrowing history per copy.
 
The database also distinguishes **members**, **librarians**, **authors**, **categories**, **borrowing transactions**, and **fines**.
 
## ✨ Features and Scope
 
| | Workflow |
|---|---|
| 👥 | Maintain member records for **students** and **teachers** |
| 🧑‍💼 | Maintain **librarian** records |
| 🗂️ | Organize books using **categories** and **authors** |
| 🏷️ | Track individual physical copies using **unique barcodes** |
| 🔄 | Record **checkouts, due dates, and returns** |
| 🔗 | Link borrowing records to members, book copies, and librarians |
| 💰 | Track **fines** and their payment status |
 
> [!IMPORTANT]
> **Implementation note:** The SQL schema and seed data are present in [`DB.sql`](./DB.sql). A database table describes the data model. It does not by itself mean a matching user interface or HTTP API endpoint is already implemented.
 
## 🧰 Technology Stack
 
| Area | Technology |
|---|---|
| Programming language | Python 3.14 or later |
| Project configuration | `pyproject.toml` |
| Environment / project runner | [`uv`](https://docs.astral.sh/uv/) |
| Database schema | MySQL-compatible SQL |
| Standard library modules | `abc`, `datetime` |
| Application design | Object-Oriented Programming |
 
 
## 🧠 Object-Oriented Programming Concepts
 
The Python project is intended to demonstrate core OOP principles:
 
| Concept | Purpose |
|---|---|
| **Encapsulation** | Keep related state and behavior together within objects |
| **Inheritance** | Reuse common behavior in specialized classes |
| **Abstraction** | Define common interfaces and hide implementation details |
| **Polymorphism** | Allow related objects to provide specialized behavior through a shared interface |
| **Properties** | Control access to object attributes |
| **Special methods** | Integrate custom objects with Python language operations |
| **Validation** | Protect objects from invalid data |
 
## 🏗️ System Design
 
The project is organized around three responsibilities:
 
1. **Application logic** represents library entities and the rules for library operations.
2. **Data storage** is the SQL schema for members, librarians, books, copies, authors, categories, borrowings, and fines.
3. **Frontend (planned)** is a user interface to be added and connected as a future step.
 
### High-level architecture
 
```mermaid
flowchart TD
    UI["🖥️ Frontend<br/><i>planned</i>"]:::planned
    APP["🐍 Application / Backend<br/><i>Python</i>"]:::exists
    DB[("🗄️ MySQL Database<br/><i>library_management</i>")]:::exists
 
    UI -. "integration to be implemented" .-> APP
    APP --> DB
 
    classDef exists fill:#d1fae5,stroke:#059669,color:#064e3b,stroke-width:2px;
    classDef planned fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px,stroke-dasharray: 5 5;
```
 
> 🟢 Solid green = present in the repository &nbsp;|&nbsp; 🟡 Dashed yellow = planned
 
This is a target direction for the project. It is **not** a claim that a deployed web application or REST API is currently available.
 
### Borrowing workflow
 
```mermaid
flowchart LR
    A([Member requests a book]) --> B{Copy<br/>Available?}
    B -- No --> C[Wait or choose<br/>another copy]
    B -- Yes --> D[Librarian records<br/>checkout]
    D --> E[Copy status:<br/>Unavailable]
    E --> F[Due date set]
    F --> G{Returned<br/>on time?}
    G -- Yes --> H[Return date recorded]
    G -- No --> I[Return recorded<br/>+ fine created]
    I --> J{{Fine: Pending}}
    J --> K{{Fine: Paid}}
    H --> L[Copy status:<br/>Available]
    I --> L
    L --> M([End])
    K --> M
```
 
### Copy status lifecycle
 
```mermaid
stateDiagram-v2
    [*] --> Available
    Available --> Unavailable: checked out
    Unavailable --> Available: returned
```
 
### Fine status lifecycle
 
```mermaid
stateDiagram-v2
    [*] --> Pending: fine recorded
    Pending --> Paid: payment received
    Paid --> [*]
```
 
## 🗃️ Database Design
 
### Entity relationship diagram
 
```mermaid
erDiagram
    CATEGORIES ||--o{ BOOKS : "classifies"
    BOOKS ||--o{ BOOK_AUTHORS : "has"
    AUTHORS ||--o{ BOOK_AUTHORS : "writes"
    BOOKS ||--o{ BOOK_COPIES : "has physical"
    MEMBERS ||--o{ BORROWINGS : "makes"
    BOOK_COPIES ||--o{ BORROWINGS : "is borrowed in"
    LIBRARIANS |o--o{ BORROWINGS : "handles"
    BORROWINGS ||--o| FINES : "may incur"
 
    MEMBERS {
        string member_code UK
        string member_type "Student | Teacher"
        string email UK
        int age "positive if set"
    }
    LIBRARIANS {
        string librarian_code UK
        string email UK
    }
    CATEGORIES {
        string name
    }
    BOOKS {
        string book_code UK
        string title
    }
    AUTHORS {
        string name
    }
    BOOK_AUTHORS {
        int book_id FK
        int author_id FK
    }
    BOOK_COPIES {
        string barcode UK
        string status "Available | Unavailable"
    }
    BORROWINGS {
        date checkout_date
        date due_date "not before checkout"
        date return_date "not before checkout"
    }
    FINES {
        decimal amount "non-negative"
        string status "Pending | Paid"
    }
```
 
 
### Tables
 
| Table | Purpose | Important relationships |
|---|---|---|
| `members` | Library members, including student and teacher types | Referenced by `borrowings` |
| `librarians` | Librarian details | Referenced by `borrowings` |
| `categories` | Book categories | Referenced by `books` |
| `books` | Book title and publication information | References `categories`; linked to `authors` via `book_authors`; linked to `book_copies` |
| `authors` | Author records | Linked to `books` via `book_authors` |
| `book_authors` | Many-to-many link between books and authors | References `books` and `authors` |
| `book_copies` | Individual physical copies with barcode and availability | References `books`; referenced by `borrowings` |
| `borrowings` | Checkout, due, and return dates | References `members`, `book_copies`, and optionally `librarians` |
| `fines` | A fine for a borrowing and its payment status | References `borrowings` |
 
### Key relationships
 
- A category can be associated with multiple books.
- A book can have multiple authors, and an author can be associated with multiple books.
- A book can have multiple physical copies.
- A member can have multiple borrowing records.
- A physical copy can appear in borrowing history over time.
- A borrowing record can have an associated fine.
- A librarian can be associated with borrowing transactions.
 
### Database constraints
 
| Rule | Detail |
|---|---|
| 🔑 Uniqueness | Member codes, librarian codes, book codes, emails (where supplied), copy barcodes |
| 🎂 Member age | Must be positive when supplied |
| 🎓 Member type | `Student` or `Teacher` |
| 📦 Copy status | `Available` or `Unavailable` |
| 📅 Due date | Cannot precede checkout date |
| 📅 Return date | Cannot precede checkout date |
| 💵 Fine amount | Non-negative |
| 💳 Fine status | `Pending` or `Paid` |
| 1️⃣ Fine per borrowing | One fine record per borrowing record |
 
 
## 🔌 Backend API Documentation
 
> [!WARNING]
> **The HTTP API contract is not yet documented.** Endpoint names, HTTP methods, request and response bodies, authentication requirements, and status codes have not been verified against the backend source, so none are listed here.
 
### Endpoint reference status
 
| API area | Documentation status |
|---|---|
| Books |  Pending documentation |
| Members |  Pending documentation |
| Librarians |  Pending documentation |
| Categories |  Pending documentation |
| Authors |  Pending documentation |
| Book copies |  Pending documentation |
| Borrowing and returns |  Pending documentation |
| Fines and payments |  Pending documentation |
 
### Template for documenting each endpoint
 
| Field | Details |
|---|---|
| Method | `GET`, `POST`, `PUT`, `PATCH`, or `DELETE` |
| Endpoint | Actual route path defined by the backend |
| Purpose | What the endpoint does |
| Authentication | Actual requirement, if any |
| Parameters | Path, query, or header parameters |
| Request body | Actual accepted JSON or form fields |
| Success response | Actual response body and HTTP status |
| Error responses | Actual validation and failure responses |
 
Once the backend routes are reviewed, replace this section with the real endpoint inventory and tested request/response examples.
 
## 📁 Repository Structure
 
```text
Library-Management-System/
├── backend/              # Backend source directory
├── frontend/             # Frontend work / planned UI
├── DB.sql                # Database schema and sample data
├── .env.example          # Example environment configuration
├── .gitignore
├── .python-version
├── __init__.py
├── pyproject.toml        # Python project metadata and script entry point
├── requirements.txt
└── README.md
```
 
The internal contents of `backend/` and `frontend/` should be documented after their implementation is reviewed.
 
## 🚀 Getting Started
 
### Prerequisites
 
- **Python 3.14 or later**
- [**`uv`**](https://docs.astral.sh/uv/) for project and environment management
- **MySQL**, to create and use the database defined in `DB.sql`
 
```bash
python --version
uv --version
```
 
### 1. Clone the repository
 
```bash
git clone https://github.com/vavi-hub/Library-Management-System.git
cd Library-Management-System
```
 
### 2. Synchronize the Python environment
 
```bash
uv sync
```

 
## 🗄️ Database Setup
 
**1. Start MySQL.** Make sure the server is running and you have permission to create a database.
 
**2. Execute the SQL script:**
 
```bash
mysql -u <your-username> -p < DB.sql
```
 
The script creates the `library_management` database, selects it, creates the tables, defines indexes and constraints, and inserts sample records. You can also open `DB.sql` in a MySQL client and run it there.
 
> [!CAUTION]
> Review the script before running it against an existing database. It contains database creation and sample-data statements.
 
## ▶️ Running the Application
 
The root `pyproject.toml` declares this entry point:
 
```toml
[project.scripts]
library-management-system = "library_management_system:main"
```
 
After synchronizing the environment, run:
 
```bash
uv run library-management-system
```
 
If the command fails, verify that the module containing `library_management_system:main` exists in your checkout and that the project is installed correctly.
 
Backend-specific server commands will be listed once the backend's own configuration and startup files are verified.
 
## 🗺️ Frontend Roadmap
 
A frontend is planned to make library operations accessible through a user-friendly interface.
 
```mermaid
flowchart LR
    A["1. Finalize backend"] --> B["2. Document API contract"]
    B --> C["3. Design UI & navigation"]
    C --> D["4. Core screens<br/>books · members · librarians · categories"]
    D --> E["5. Copy availability<br/>& borrowing"]
    E --> F["6. Returns, fines<br/>& payment views"]
    F --> G["7. Integrate with<br/>verified APIs"]
    G --> H["8. End-to-end tests"]
    H --> I["9. Screenshots<br/>& usage docs"]
 
    classDef todo fill:#fef3c7,stroke:#d97706,color:#78350f;
    class A,B,C,D,E,F,G,H,I todo;
```
 
### Checklist
 
- [ ] Review and finalize backend functionality
- [ ] Define and document the backend API contract
- [ ] Design the frontend layout and navigation
- [ ] Build screens for books, members, librarians, and categories
- [ ] Add book-copy availability and borrowing workflows
- [ ] Add return, overdue fine, and payment-status views
- [ ] Integrate frontend screens with verified backend APIs
- [ ] Add end-to-end testing for important library workflows
- [ ] Add screenshots and usage instructions
 
These are roadmap items, not claims that the features are complete.
 
## ✅ Validation and Constraints
 
The database schema enforces several integrity rules: unique identifiers, valid status values, non-negative fine amounts, and date checks. Application-level validation should complement these constraints so users get clear, useful error messages.
 
## 🤝 Contributing
 
Contributions, bug reports, and suggestions are welcome while the project is in progress.
 
1. **Fork** the repository.
2. **Create a feature branch:**
```bash
git checkout -b feature/your-feature
```
3. **Make your changes** and test them.
4. **Commit:**
```bash
git add .
git commit -m "Add: describe your change"
```
5. **Push** your branch and open a **pull request**.
 
## 👤 Author
 
**Vibhu Vats**
 
[![GitHub](https://img.shields.io/badge/GitHub-vavi--hub-181717?style=flat&logo=github)](https://github.com/vavi-hub)
 
## 📄 License
 
No license file or explicit license grant has been verified. Add a `LICENSE` file if you want to specify permissions for reuse, modification, or distribution.
 
---
 
<div align="center">
 
⭐ If you find this project useful, consider giving it a star!
 
</div>