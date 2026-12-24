import { useCallback, useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Pencil,
    Trash2,
    X,
    Mail,
    Phone,
    BookUser,
    Search,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import api from "../../api/axios";

const initialForm = {
    name: "",
    contact: "",
    email: "",
    username: "",
    password: ""
};

const PER_PAGE = 20;

const Librarians = () => {
    const [librarians, setLibrarians] = useState([]);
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
    const [editingLibrarian, setEditingLibrarian] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch librarians.
    const fetchLibrarians = useCallback(async () => {
        setLoading(true);

        try {
            const response = await api.get("/admin/librarians", {
                params: {
                    page,
                    per_page: PER_PAGE,
                    search
                }
            });

            setLibrarians(response.data.librarians || []);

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
                "Failed to load librarians."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    // Load librarians whenever page or search changes.
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLibrarians();
        }, search ? 300 : 0);

        return () => clearTimeout(timer);
    }, [fetchLibrarians, search]);

    // Handle input changes.
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Handle search.
    const handleSearch = (event) => {
        setSearch(event.target.value);
        setPage(1);
    };

    // Open Add form.
    const handleAdd = () => {
        setEditingLibrarian(null);
        setFormData(initialForm);
        setFormError("");
        setShowForm(true);
    };

    // Open Edit form.
    const handleEdit = (librarian) => {
        setEditingLibrarian(librarian);

        setFormData({
            name: librarian.name || "",
            contact: librarian.contact || "",
            email: librarian.email || "",
            username: "",
            password: ""
        });

        setFormError("");
        setShowForm(true);
    };

    // Close form.
    const handleCancel = () => {
        setShowForm(false);
        setEditingLibrarian(null);
        setFormData(initialForm);
        setFormError("");
    };

    // Add or update librarian.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        if (!formData.name.trim() || !formData.email.trim()) {
            setFormError("Name and email are required.");
            return;
        }

        if (!editingLibrarian) {
            if (!formData.username.trim() || !formData.password) {
                setFormError(
                    "Username and password are required."
                );
                return;
            }

            if (formData.password.length < 8) {
                setFormError(
                    "Password must contain at least 8 characters."
                );
                return;
            }
        }

        const payload = {
            name: formData.name.trim(),
            contact: formData.contact.trim(),
            email: formData.email.trim()
        };

        setSubmitting(true);

        try {
            if (editingLibrarian) {
                await api.put(
                    `/admin/librarians/${editingLibrarian.librarian_id}`,
                    payload
                );

                window.alert("Librarian updated successfully.");
            } else {
                await api.post("/admin/librarians", {
                    ...payload,
                    username: formData.username.trim(),
                    password: formData.password
                });

                window.alert("Librarian added successfully.");
                setPage(1);
            }

            handleCancel();
            await fetchLibrarians();
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                "Failed to save librarian."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete librarian.
    const handleDelete = async (librarianId, librarianName) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${librarianName}?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/admin/librarians/${librarianId}`);

            window.alert("Librarian deleted successfully.");

            // If the current page becomes empty, go to the previous page.
            if (librarians.length === 1 && page > 1) {
                setPage((previous) => previous - 1);
            } else {
                await fetchLibrarians();
            }
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Failed to delete librarian."
            );
        }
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
                    <h1>Manage Librarians</h1>
                    <p>Create and manage library staff accounts.</p>
                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                        if (showForm) {
                            handleCancel();
                        } else {
                            handleAdd();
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
                            <UserPlus size={18} />
                            Add Librarian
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
                        <p>Total Librarians</p>
                        <h2>{pagination.total_records}</h2>
                    </div>
                </div>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
                <form className="book-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingLibrarian
                            ? "Edit Librarian"
                            : "Add New Librarian"}
                    </h2>

                    {formError && (
                        <div className="form-error" role="alert">
                            {formError}
                        </div>
                    )}

                    <div className="form-grid">

                        <div className="form-group">
                            <label htmlFor="name">Full Name *</label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter full name"
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="contact">Contact</label>
                            <input
                                id="contact"
                                type="text"
                                name="contact"
                                value={formData.contact}
                                onChange={handleChange}
                                placeholder="Enter contact number"
                                disabled={submitting}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address *</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {!editingLibrarian && (
                            <>
                                <div className="form-group">
                                    <label htmlFor="username">
                                        Username *
                                    </label>
                                    <input
                                        id="username"
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Create username"
                                        required
                                        disabled={submitting}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="password">
                                        Password *
                                    </label>
                                    <input
                                        id="password"
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Minimum 8 characters"
                                        minLength={8}
                                        required
                                        disabled={submitting}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingLibrarian
                                    ? "Update Librarian"
                                    : "Add Librarian"}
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

            {/* Librarians Table Heading */}
            <div className="section-header">
                <div>
                    <h2>
                        <BookUser size={20} />
                        Librarians List
                    </h2>
                    <p>View and manage registered library staff.</p>
                </div>
            </div>

            {/* Search */}
            <div className="search-container">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search librarians by name..."
                    value={search}
                    onChange={handleSearch}
                />
            </div>

            {/* Librarians Table */}
            {loading ? (
                <div className="empty-state">
                    <p>Loading librarians...</p>
                </div>
            ) : librarians.length === 0 ? (
                <div className="empty-state">
                    <Users size={38} />
                    <h3>No librarians found</h3>
                    <p>
                        {search
                            ? "Try another search term."
                            : "Add your first librarian to get started."}
                    </p>
                </div>
            ) : (
                <>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Librarian Code</th>
                                    <th>Name</th>
                                    <th>Contact</th>
                                    <th>Email</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {librarians.map((librarian) => (
                                    <tr key={librarian.librarian_id}>
                                        <td>
                                            <strong>
                                                {librarian.librarian_code}
                                            </strong>
                                        </td>

                                        <td>{librarian.name}</td>

                                        <td>
                                            <span>
                                                <Phone size={14} />
                                                {librarian.contact || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span>
                                                <Mail size={14} />
                                                {librarian.email || "-"}
                                            </span>
                                        </td>

                                        <td className="table-actions">
                                            <button
                                                type="button"
                                                className="btn-edit"
                                                onClick={() =>
                                                    handleEdit(librarian)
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
                                                        librarian.librarian_id,
                                                        librarian.name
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
                                of {pagination.total_records} librarians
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

export default Librarians;