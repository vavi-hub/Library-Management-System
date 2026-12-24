import { useCallback, useEffect, useState } from "react";
import {
    UserRound,
    Plus,
    Pencil,
    Trash2,
    X,
    Users,
    Search,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import api from "../../api/axios";

const PER_PAGE = 20;

const Authors = () => {
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination and search.
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [pagination, setPagination] = useState({
        page: 1,
        per_page: PER_PAGE,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false
    });

    // Form states.
    const [showForm, setShowForm] = useState(false);
    const [editingAuthorId, setEditingAuthorId] = useState(null);
    const [authorName, setAuthorName] = useState("");
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch authors.
    const fetchAuthors = useCallback(async (requestedPage = page) => {
        setLoading(true);

        try {
            const response = await api.get("/admin/authors", {
                params: {
                    page: requestedPage,
                    per_page: PER_PAGE,
                    search
                }
            });

            setAuthors(response.data.authors || []);

            setPagination(
                response.data.pagination || {
                    page: 1,
                    per_page: PER_PAGE,
                    total_records: 0,
                    total_pages: 0,
                    has_next: false,
                    has_previous: false
                }
            );

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load authors."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    // Fetch when page or search changes.
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAuthors();
        }, search ? 300 : 0);

        return () => clearTimeout(timer);
    }, [fetchAuthors, search]);

    // Reset form.
    const resetForm = () => {
        setAuthorName("");
        setEditingAuthorId(null);
        setFormError("");
    };

    // Open edit form.
    const handleEdit = (author) => {
        setEditingAuthorId(author.author_id);
        setAuthorName(author.author_name);
        setFormError("");
        setShowForm(true);
    };

    // Handle search.
    const handleSearch = (event) => {
        setSearch(event.target.value);
        setPage(1);
    };

    // Add or update author.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const trimmedName = authorName.trim();

        if (!trimmedName) {
            setFormError("Author name is required.");
            return;
        }

        setSubmitting(true);

        try {
            if (editingAuthorId) {
                await api.put(
                    `/admin/authors/${editingAuthorId}`,
                    { author_name: trimmedName }
                );

                window.alert("Author updated successfully.");
            } else {
                await api.post(
                    "/admin/authors",
                    { author_name: trimmedName }
                );

                window.alert("Author created successfully.");
            }

            resetForm();
            setShowForm(false);

            // Refresh from the first page after adding.
            if (!editingAuthorId) {
                setPage(1);

                if (page === 1) {
                    await fetchAuthors(1);
                }
            } else {
                await fetchAuthors();
            }
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                (
                    editingAuthorId
                        ? "Failed to update author."
                        : "Failed to create author."
                )
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete author.
    const handleDelete = async (authorId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this author?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/authors/${authorId}`);

            window.alert("Author deleted successfully.");

            if (authors.length === 1 && page > 1) {
                setPage((previous) => previous - 1);
            } else {
                await fetchAuthors();
            }
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Failed to delete author."
            );
        }
    };

    // Cancel form.
    const handleCancel = () => {
        resetForm();
        setShowForm(false);
    };

    // Generate visible page numbers.
    const getPageNumbers = () => {
        const totalPages = pagination.total_pages;
        const pages = [];

        const start = Math.max(1, page - 2);
        const end = Math.min(totalPages, page + 2);

        for (let number = start; number <= end; number++) {
            pages.push(number);
        }

        return pages;
    };

    return (
        <div className="books-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Manage Authors</h1>
                    <p>Add, update, and manage library authors.</p>
                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                        if (showForm) {
                            handleCancel();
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
                            Add New Author
                        </>
                    )}
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="form-error" role="alert">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users size={23} />
                    </div>

                    <div className="stat-details">
                        <p>Total Authors</p>
                        <h2>{pagination.total_records}</h2>
                    </div>
                </div>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
                <form className="book-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingAuthorId
                            ? "Edit Author"
                            : "Add New Author"}
                    </h2>

                    {formError && (
                        <div className="form-error" role="alert">
                            {formError}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="author_name">
                            Author Name
                        </label>

                        <input
                            id="author_name"
                            name="author_name"
                            type="text"
                            maxLength={100}
                            value={authorName}
                            onChange={(event) =>
                                setAuthorName(event.target.value)
                            }
                            placeholder="Enter author name"
                            required
                            disabled={submitting}
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? editingAuthorId
                                    ? "Updating Author..."
                                    : "Adding Author..."
                                : editingAuthorId
                                    ? "Update Author"
                                    : "Save Author"}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={handleCancel}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Authors Table Heading */}
            <div className="section-header">
                <div>
                    <h2>
                        <UserRound size={20} />
                        Authors List
                    </h2>
                    <p>Manage all registered library authors.</p>
                </div>
            </div>

            {/* Search */}
            <div className="search-container">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search authors by name..."
                    value={search}
                    onChange={handleSearch}
                />
            </div>

            {/* Authors Table */}
            {loading ? (
                <div className="empty-state">
                    <p>Loading authors...</p>
                </div>
            ) : authors.length === 0 ? (
                <div className="empty-state">
                    <UserRound size={38} />
                    <h3>No authors found</h3>
                    <p>
                        {search
                            ? "Try another search term."
                            : "Add your first author to get started."}
                    </p>
                </div>
            ) : (
                <>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Author Name</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {authors.map((author) => (
                                    <tr key={author.author_id}>
                                        <td>{author.author_id}</td>

                                        <td>
                                            <strong>
                                                {author.author_name}
                                            </strong>
                                        </td>

                                        <td className="table-actions">
                                            <button
                                                type="button"
                                                className="btn-edit"
                                                onClick={() =>
                                                    handleEdit(author)
                                                }
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-delete"
                                                onClick={() =>
                                                    handleDelete(
                                                        author.author_id
                                                    )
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
                    {pagination.total_pages > 1 && (
                        <div className="pagination-container">
                            <p>
                                Showing{" "}
                                {(page - 1) * PER_PAGE + 1}–
                                {Math.min(
                                    page * PER_PAGE,
                                    pagination.total_records
                                )}{" "}
                                of {pagination.total_records} authors
                            </p>

                            <div className="pagination-controls">
                                <button
                                    type="button"
                                    className="pagination-button"
                                    disabled={!pagination.has_previous}
                                    onClick={() =>
                                        setPage((previous) => previous - 1)
                                    }
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>

                                {getPageNumbers().map((number) => (
                                    <button
                                        type="button"
                                        key={number}
                                        className={`pagination-number ${
                                            page === number ? "active" : ""
                                        }`}
                                        onClick={() => setPage(number)}
                                    >
                                        {number}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    className="pagination-button"
                                    disabled={!pagination.has_next}
                                    onClick={() =>
                                        setPage((previous) => previous + 1)
                                    }
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Authors;