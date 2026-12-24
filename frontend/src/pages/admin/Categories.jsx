import { useCallback, useEffect, useState } from "react";
import {
    Tags,
    Plus,
    Pencil,
    Trash2,
    X,
    FolderOpen,
    Search
} from "lucide-react";
import api from "../../api/axios";

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination and search.
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        page: 1,
        per_page: 20,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false
    });
    const [search, setSearch] = useState("");

    // Form state.
    const [showForm, setShowForm] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [categoryName, setCategoryName] = useState("");
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch categories from the backend.
    const fetchCategories = useCallback(async (requestedPage = page) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/categories", {
                params: {
                    page: requestedPage,
                    per_page: 20,
                    search: search.trim()
                }
            });

            setCategories(response.data.categories || []);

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
                "Failed to load categories."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Reset form fields.
    const resetForm = () => {
        setCategoryName("");
        setEditingCategoryId(null);
        setFormError("");
    };

    // Open edit form.
    const handleEdit = (category) => {
        setEditingCategoryId(category.category_id);
        setCategoryName(category.category_name);
        setFormError("");
        setShowForm(true);
    };

    // Create or update category.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        const trimmedName = categoryName.trim();

        if (!trimmedName) {
            setFormError("Category name is required.");
            return;
        }

        setSubmitting(true);

        try {
            if (editingCategoryId) {
                await api.put(
                    `/admin/categories/${editingCategoryId}`,
                    { category_name: trimmedName }
                );
            } else {
                await api.post(
                    "/admin/categories",
                    { category_name: trimmedName }
                );
            }

            resetForm();
            setShowForm(false);

            if (page !== 1) {
                setPage(1);
            } else {
                await fetchCategories(1);
            }
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                (
                    editingCategoryId
                        ? "Failed to update category."
                        : "Failed to create category."
                )
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete category.
    const handleDelete = async (categoryId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/categories/${categoryId}`);

            if (categories.length === 1 && page > 1) {
                setPage((previousPage) => previousPage - 1);
            } else {
                await fetchCategories();
            }
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Failed to delete category."
            );
        }
    };

    // Cancel form.
    const handleCancel = () => {
        resetForm();
        setShowForm(false);
    };

    // Search categories.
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

    // Generate a small range of page buttons.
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
            <div className="page-heading">
                <div>
                    <h1>Manage Categories</h1>
                    <p>Create and manage library book categories.</p>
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
                            Add New Category
                        </>
                    )}
                </button>
            </div>

            {/* Total Categories */}
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Tags size={23} />
                    </div>

                    <div className="stat-details">
                        <p>Total Categories</p>
                        <h2>{pagination.total_records}</h2>
                    </div>
                </div>
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <form className="book-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingCategoryId
                            ? "Edit Category"
                            : "Add New Category"}
                    </h2>

                    {formError && (
                        <div className="form-error" role="alert">
                            {formError}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="category_name">
                            Category Name
                        </label>

                        <input
                            id="category_name"
                            name="category_name"
                            type="text"
                            maxLength={100}
                            value={categoryName}
                            onChange={(event) =>
                                setCategoryName(event.target.value)
                            }
                            placeholder="Enter category name"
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
                                ? editingCategoryId
                                    ? "Updating Category..."
                                    : "Adding Category..."
                                : editingCategoryId
                                    ? "Update Category"
                                    : "Save Category"}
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

            {/* Categories List Header */}
            <div className="section-header">
                <div>
                    <h2>
                        <FolderOpen size={20} />
                        Categories List
                    </h2>
                    <p>Manage all available book categories.</p>
                </div>
            </div>

            {/* Search */}
            <div className="search-container">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search categories by name..."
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

            {/* Loading */}
            {loading ? (
                <div className="empty-state">
                    <p>Loading categories...</p>
                </div>
            ) : error ? (
                <div className="form-error">{error}</div>
            ) : categories.length === 0 ? (
                <div className="empty-state">
                    <FolderOpen size={38} />
                    <h3>No categories found</h3>
                    <p>
                        {search
                            ? "Try searching with another category name."
                            : "Add your first category to get started."}
                    </p>
                </div>
            ) : (
                <>
                    {/* Categories Table */}
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Category Name</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {categories.map((category) => (
                                    <tr key={category.category_id}>
                                        <td>{category.category_id}</td>

                                        <td>
                                            <strong>
                                                {category.category_name}
                                            </strong>
                                        </td>

                                        <td className="table-actions">
                                            <button
                                                type="button"
                                                className="btn-edit"
                                                onClick={() =>
                                                    handleEdit(category)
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
                                                        category.category_id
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
                    <div className="pagination-container">
                        <p>
                            Showing{" "}
                            {(page - 1) * pagination.per_page + 1}–{" "}
                            {(page - 1) * pagination.per_page +
                                categories.length}{" "}
                            of {pagination.total_records} categories
                        </p>

                        <div className="pagination-controls">
                            <button
                                type="button"
                                className="pagination-button"
                                disabled={!pagination.has_previous}
                                onClick={() => handlePageChange(page - 1)}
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
                                onClick={() => handlePageChange(page + 1)}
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

export default Categories;