import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    X,
    BookOpen,
    Search
} from "lucide-react";
import api from "../../api/axios";

const initialFormData = {
    book_code: "",
    title: "",
    category_id: "",
    publication_year: "",
    author_ids: [],
    copies: [""]
};

const Books = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination and search.
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [pagination, setPagination] = useState({
        page: 1,
        per_page: 20,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false
    });

    // Form visibility and editing.
    const [showForm, setShowForm] = useState(false);
    const [editingBookId, setEditingBookId] = useState(null);

    // Dropdown data.
    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);

    const [formData, setFormData] = useState(initialFormData);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch paginated books.
    const fetchBooks = useCallback(async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/books", {
                params: {
                    page: requestedPage,
                    per_page: 20,
                    search: search.trim()
                }
            });

            setBooks(response.data.books || []);

            setPagination(
                response.data.pagination || {
                    page: 1,
                    per_page: 20,
                    total_records: 0,
                    total_pages: 0,
                    has_next: false,
                    has_previous: false
                }
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load books."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    // Fetch all categories and authors for dropdowns.
    useEffect(() => {
        const fetchFormData = async () => {
            try {
                const [categoryResponse, authorResponse] =
                    await Promise.all([
                        api.get("/admin/categories", {
                            params: { all: true }
                        }),
                        api.get("/admin/authors", {
                            params: { all: true }
                        })
                    ]);

                setCategories(categoryResponse.data.categories || []);
                setAuthors(authorResponse.data.authors || []);
            } catch (err) {
                setFormError(
                    err.response?.data?.message ||
                    "Failed to load categories and authors."
                );
            }
        };

        fetchFormData();
    }, []);

    // Handle normal inputs.
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Handle author selection.
    const handleAuthorChange = (event) => {
        const selectedAuthors = Array.from(
            event.target.selectedOptions,
            (option) => Number(option.value)
        );

        setFormData((previous) => ({
            ...previous,
            author_ids: selectedAuthors
        }));
    };

    // Handle copy barcode changes.
    const handleCopyChange = (index, value) => {
        setFormData((previous) => {
            const updatedCopies = [...previous.copies];
            updatedCopies[index] = value;

            return {
                ...previous,
                copies: updatedCopies
            };
        });
    };

    // Add copy field.
    const addCopyField = () => {
        setFormData((previous) => ({
            ...previous,
            copies: [...previous.copies, ""]
        }));
    };

    // Remove copy field.
    const removeCopyField = (index) => {
        setFormData((previous) => ({
            ...previous,
            copies: previous.copies.filter(
                (_, currentIndex) => currentIndex !== index
            )
        }));
    };

    // Edit book.
    const handleEdit = (book) => {
        setEditingBookId(book.book_id);

        setFormData({
            book_code: book.book_code,
            title: book.title,
            category_id: String(book.category_id),
            publication_year: book.publication_year || "",
            author_ids: [],
            copies: [""]
        });

        setFormError("");
        setShowForm(true);
    };

    // Reset form.
    const resetForm = () => {
        setFormData({
            ...initialFormData,
            author_ids: [],
            copies: [""]
        });

        setEditingBookId(null);
        setFormError("");
    };

    // Delete book.
    const handleDelete = async (bookId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this book?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/books/${bookId}`);

            if (books.length === 1 && page > 1) {
                setPage((previousPage) => previousPage - 1);
            } else {
                await fetchBooks();
            }
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Failed to delete book."
            );
        }
    };

    // Submit form.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const copies = formData.copies
            .map((barcode) => barcode.trim())
            .filter(Boolean);

        if (
            !formData.book_code.trim() ||
            !formData.title.trim()
        ) {
            setFormError("Book code and title are required.");
            return;
        }

        if (!formData.category_id) {
            setFormError("Please select a category.");
            return;
        }

        if (
            formData.publication_year &&
            (
                !Number.isInteger(Number(formData.publication_year)) ||
                Number(formData.publication_year) < 1
            )
        ) {
            setFormError("Please enter a valid publication year.");
            return;
        }

        if (new Set(copies).size !== copies.length) {
            setFormError("Duplicate barcodes are not allowed.");
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                book_code: formData.book_code.trim(),
                title: formData.title.trim(),
                category_id: Number(formData.category_id),
                publication_year: formData.publication_year
                    ? Number(formData.publication_year)
                    : null,
                author_ids: formData.author_ids,
                copies
            };

            if (editingBookId) {
                await api.put(
                    `/admin/books/${editingBookId}`,
                    {
                        title: payload.title,
                        category_id: payload.category_id,
                        publication_year: payload.publication_year
                    }
                );
            } else {
                await api.post("/admin/books", payload);
            }

            resetForm();
            setShowForm(false);

            if (page !== 1) {
                setPage(1);
            } else {
                await fetchBooks(1);
            }
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                "Failed to save book."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Search books.
    const handleSearch = (event) => {
        setSearch(event.target.value);
        setPage(1);
    };

    // Change page.
    const handlePageChange = (newPage) => {
        if (
            newPage < 1 ||
            newPage > pagination.total_pages ||
            newPage === page
        ) {
            return;
        }

        setPage(newPage);
    };

    // Generate page numbers.
    const getPageNumbers = () => {
        const totalPages = pagination.total_pages;

        const startPage = Math.max(1, page - 2);
        const endPage = Math.min(totalPages, startPage + 4);
        const adjustedStart = Math.max(1, endPage - 4);

        return Array.from(
            { length: endPage - adjustedStart + 1 },
            (_, index) => adjustedStart + index
        );
    };

    return (
        <div className="books-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Manage Books</h1>
                    <p>Add, update and manage library books.</p>
                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                            setShowForm(false);
                        } else {
                            resetForm();
                            setShowForm(true);
                        }
                    }}
                    disabled={submitting}
                >
                    {showForm ? (
                        <>
                            <X size={18} />
                            Cancel
                        </>
                    ) : (
                        <>
                            <Plus size={18} />
                            Add New Book
                        </>
                    )}
                </button>
            </div>

            {/* Book Form */}
            {showForm && (
                <form
                    className="book-form"
                    onSubmit={handleSubmit}
                >
                    <h2>
                        {editingBookId ? "Edit Book" : "Add New Book"}
                    </h2>

                    {formError && (
                        <p className="form-error" role="alert">
                            {formError}
                        </p>
                    )}

                    <div className="form-grid">

                        <div className="form-group">
                            <label htmlFor="book_code">
                                Book Code
                            </label>

                            <input
                                id="book_code"
                                name="book_code"
                                type="text"
                                maxLength={20}
                                value={formData.book_code}
                                onChange={handleInputChange}
                                readOnly={Boolean(editingBookId)}
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="title">
                                Book Title
                            </label>

                            <input
                                id="title"
                                name="title"
                                type="text"
                                maxLength={150}
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="category_id">
                                Category
                            </label>

                            <select
                                id="category_id"
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleInputChange}
                                required
                                disabled={submitting}
                            >
                                <option value="">
                                    Select Category
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category.category_id}
                                        value={category.category_id}
                                    >
                                        {category.category_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="publication_year">
                                Publication Year
                            </label>

                            <input
                                id="publication_year"
                                name="publication_year"
                                type="number"
                                min="1"
                                step="1"
                                value={formData.publication_year}
                                onChange={handleInputChange}
                                disabled={submitting}
                            />
                        </div>

                    </div>

                    {!editingBookId && (
                        <>
                            <div className="form-group">
                                <label htmlFor="author_ids">
                                    Authors
                                </label>

                                <select
                                    id="author_ids"
                                    multiple
                                    value={formData.author_ids.map(String)}
                                    onChange={handleAuthorChange}
                                    className="multi-select"
                                    disabled={submitting}
                                >
                                    {authors.map((author) => (
                                        <option
                                            key={author.author_id}
                                            value={author.author_id}
                                        >
                                            {author.author_name}
                                        </option>
                                    ))}
                                </select>

                                <small>
                                    Hold Ctrl to select multiple authors.
                                </small>
                            </div>

                            <div className="form-group">
                                <label>Copy Barcodes</label>

                                {formData.copies.map((barcode, index) => (
                                    <div
                                        className="copy-input-row"
                                        key={index}
                                    >
                                        <input
                                            type="text"
                                            maxLength={30}
                                            placeholder={`Barcode ${index + 1}`}
                                            value={barcode}
                                            onChange={(event) =>
                                                handleCopyChange(
                                                    index,
                                                    event.target.value
                                                )
                                            }
                                            disabled={submitting}
                                        />

                                        {formData.copies.length > 1 && (
                                            <button
                                                type="button"
                                                className="btn-delete"
                                                onClick={() =>
                                                    removeCopyField(index)
                                                }
                                                disabled={submitting}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={addCopyField}
                                    disabled={submitting}
                                >
                                    <Plus size={16} />
                                    Add Another Copy
                                </button>
                            </div>
                        </>
                    )}

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingBookId
                                    ? "Update Book"
                                    : "Save Book"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => {
                                resetForm();
                                setShowForm(false);
                            }}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Books List Header */}
            <div className="section-header">
                <div>
                    <h2>
                        <BookOpen size={21} />
                        Books Collection
                    </h2>

                    <p>
                        Total Books: {pagination.total_records}
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="search-container">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search books by title..."
                    value={search}
                    onChange={handleSearch}
                />

                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* Loading and Error States */}
            {loading ? (
                <div className="empty-state">
                    <p>Loading books...</p>
                </div>
            ) : error ? (
                <div className="form-error" role="alert">
                    {error}
                </div>
            ) : books.length === 0 ? (
                <div className="empty-state">
                    <BookOpen size={36} />
                    <h3>No books found</h3>
                    <p>
                        {search
                            ? "Try searching with another book title."
                            : "Add your first book to get started."}
                    </p>
                </div>
            ) : (
                <>
                    {/* Books Table */}
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Book Code</th>
                                    <th>Title</th>
                                    <th>Category ID</th>
                                    <th>Publication Year</th>
                                    <th>Authors</th>
                                    <th>Total Copies</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {books.map((book) => (
                                    <tr key={book.book_id}>
                                        <td>{book.book_id}</td>
                                        <td>{book.book_code}</td>
                                        <td>{book.title}</td>
                                        <td>{book.category_id}</td>

                                        <td>
                                            {book.publication_year || "N/A"}
                                        </td>

                                        <td>
                                            {book.authors?.length > 0
                                                ? book.authors
                                                    .map(
                                                        (author) =>
                                                            author.author_name
                                                    )
                                                    .join(", ")
                                                : "N/A"}
                                        </td>

                                        <td>
                                            {book.copies?.length || 0}
                                        </td>

                                        <td className="table-actions">
                                            <button
                                                type="button"
                                                className="btn-edit"
                                                onClick={() =>
                                                    handleEdit(book)
                                                }
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-delete"
                                                onClick={() =>
                                                    handleDelete(book.book_id)
                                                }
                                            >
                                                <Trash2 size={14} />
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="pagination-container">
                        <p>
                            Showing{" "}
                            {(page - 1) * pagination.per_page + 1}–
                            {(page - 1) * pagination.per_page +
                                books.length}{" "}
                            of {pagination.total_records} books
                        </p>

                        <div className="pagination-controls">
                            <button
                                type="button"
                                className="pagination-button"
                                disabled={!pagination.has_previous}
                                onClick={() =>
                                    handlePageChange(page - 1)
                                }
                            >
                                Previous
                            </button>

                            {getPageNumbers().map((pageNumber) => (
                                <button
                                    type="button"
                                    key={pageNumber}
                                    className={`pagination-number ${
                                        page === pageNumber ? "active" : ""
                                    }`}
                                    onClick={() =>
                                        handlePageChange(pageNumber)
                                    }
                                >
                                    {pageNumber}
                                </button>
                            ))}

                            <button
                                type="button"
                                className="pagination-button"
                                disabled={!pagination.has_next}
                                onClick={() =>
                                    handlePageChange(page + 1)
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Books;