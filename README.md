[6:26 pm, 6/12/2026] Bro: <div align="center">
 
# 📚 Library Management System
 
*A Python-based system that models core library operations: books, members, copies, borrowing, due dates and fines.*
 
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
> *Project status: In Progress.*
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
 
The data model *separates books from physical copies*. This makes it possible to:
 
- represent multiple copies of the same title,
- track the availability of each copy independently,
- keep a full borrowing history per copy.
 
The database also distinguishes *members, **librarians, **authors, **categories, **borrowing transactions, and **fines*.
 
## ✨ Features and Scope
 
| | Workflow |
|---|---|
| 👥 | Maintain member records for *students* and *teachers* |
| 🧑‍💼 | Maintain *librarian* records |
| 🗂️ | Organize books using *categories* and *authors* |
| 🏷️ | Track individual physical copies using *unique barcodes* |
| 🔄 | Record *checkouts, due dates, and returns* |
| 🔗 | Link borrowing records to members, book copies, and librarians |
| 💰 | Track *fines* and their payment status |
 
> [!IMPORTANT]
> *Implementation note:* The SQL schema and seed data are present in [DB.sql](./DB.sql). A database table describes the data model. It does not by itself mean a matching user interface or HTTP API endpoint is already implemented.
 
## 🧰 Technology Stack
 
| Area | Technology |
|---|---|
| Programming language | Python 3.14 or later |
| Project configuration | pyproject.toml |
| Environment / project runner | [uv](https://docs.astral.sh/uv/) |
| Database schema | MySQL-compatible SQL |
| Standard library modules | abc, datetime |
| Application design | Object-Oriented Programming |
 
The current pyproject.toml declares *no third-party Python runtime dependencies*.
 
## 🧠 Object-Oriented Programming Concepts
 
The Python project is intended to demonstrate core OOP principles:
 
| Concept | Purpose |
|---|---|
| *Encapsulation* | Keep related state and behavior together within objects |
| *Inheritance* | Reuse common behavior in specialized classes |
| *Abstraction* | Define common interfaces and hide implementation details |
| *Polymorphism* | Allow related objects to provide specialized behavior through…