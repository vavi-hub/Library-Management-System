import { useCallback, useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Pencil,
    Trash2,
    X,
    Mail,
    Phone,
    GraduationCap,
    Search,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import api from "../../api/axios";

const initialForm = {
    name: "",
    age: "",
    contact: "",
    email: "",
    member_type: "Student",
    username: "",
    password: ""
};

const Members = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination and search.
    const [page, setPage] = useState(1);
    const perPage = 20;
    const [search, setSearch] = useState("");

    const [pagination, setPagination] = useState({
        page: 1,
        per_page: 20,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false
    });

    // Form state.
    const [showForm, setShowForm] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch members from backend.
    const fetchMembers = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/admin/members", {
                params: {
                    page,
                    per_page: perPage,
                    search: search.trim()
                }
            });

            setMembers(response.data.members || []);

            if (response.data.pagination) {
                const pageInfo = response.data.pagination;

                setPagination(pageInfo);

                // If the last member on a page was deleted,
                // move back to the previous available page.
                if (
                    pageInfo.total_pages > 0 &&
                    page > pageInfo.total_pages
                ) {
                    setPage(pageInfo.total_pages);
                }
            }

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load members."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    // Load members whenever page or search changes.
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchMembers();
        }, search ? 300 : 0);

        return () => clearTimeout(timer);
    }, [fetchMembers, search]);

    // Handle form input changes.
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Open Add Member form.
    const handleAdd = () => {
        setEditingMember(null);
        setFormData(initialForm);
        setFormError("");
        setShowForm(true);
    };

    // Open Edit Member form.
    const handleEdit = (member) => {
        setEditingMember(member);

        setFormData({
            name: member.name || "",
            age: member.age ?? "",
            contact: member.contact || "",
            email: member.email || "",
            member_type: member.member_type || "Student",
            username: "",
            password: ""
        });

        setFormError("");
        setShowForm(true);
    };

    // Close form.
    const handleCancel = () => {
        setShowForm(false);
        setEditingMember(null);
        setFormData(initialForm);
        setFormError("");
    };

    // Submit Add or Edit form.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        if (!formData.name.trim() || !formData.email.trim()) {
            setFormError("Name and email are required.");
            return;
        }

        if (!editingMember) {
            if (!formData.username.trim() || !formData.password) {
                setFormError("Username and password are required.");
                return;
            }

            if (formData.password.length < 8) {
                setFormError(
                    "Password must contain at least 8 characters."
                );
                return;
            }
        }

        if (
            formData.age !== "" &&
            (!Number.isInteger(Number(formData.age)) ||
                Number(formData.age) <= 0)
        ) {
            setFormError("Age must be a positive number.");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            age: formData.age === "" ? null : Number(formData.age),
            contact: formData.contact.trim(),
            email: formData.email.trim(),
            member_type: formData.member_type
        };

        setSubmitting(true);

        try {
            if (editingMember) {
                await api.put(
                    `/admin/members/${editingMember.member_id}`,
                    payload
                );

                window.alert("Member updated successfully.");
            } else {
                await api.post("/admin/members", {
                    ...payload,
                    username: formData.username.trim(),
                    password: formData.password
                });

                window.alert("Member added successfully.");

                // Newly added member may be on the first page.
                setPage(1);
            }

            handleCancel();
            await fetchMembers();
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                "Failed to save member."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete member.
    const handleDelete = async (memberId, memberName) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${memberName}?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/admin/members/${memberId}`);

            window.alert("Member deleted successfully.");

            await fetchMembers();
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Failed to delete member."
            );
        }
    };

    // Generate a compact range of page numbers.
    const getPageNumbers = () => {
        const totalPages = pagination.total_pages;
        const start = Math.max(1, page - 2);
        const end = Math.min(totalPages, page + 2);

        return Array.from(
            { length: end - start + 1 },
            (_, index) => start + index
        );
    };

    return (
        <div className="books-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Manage Members</h1>
                    <p>Register and manage library members.</p>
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
                            Add Member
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

            {/* Member Statistics */}
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users size={23} />
                    </div>

                    <div className="stat-details">
                        <p>Total Members</p>
                        <h2>{pagination.total_records}</h2>
                    </div>
                </div>
            </div>

            {/* Add/Edit Member Form */}
            {showForm && (
                <form className="book-form" onSubmit={handleSubmit}>
                    <h2>
                        {editingMember
                            ? "Edit Member"
                            : "Add New Member"}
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
                            <label htmlFor="age">Age</label>
                            <input
                                id="age"
                                type="number"
                                name="age"
                                min="1"
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="Enter age"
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

                        <div className="form-group">
                            <label htmlFor="member_type">Member Type *</label>
                            <select
                                id="member_type"
                                name="member_type"
                                value={formData.member_type}
                                onChange={handleChange}
                                disabled={submitting}
                            >
                                <option value="Student">Student</option>
                                <option value="Teacher">Teacher</option>
                            </select>
                        </div>

                        {!editingMember && (
                            <>
                                <div className="form-group">
                                    <label htmlFor="username">Username *</label>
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
                                    <label htmlFor="password">Password *</label>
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
                                : editingMember
                                    ? "Update Member"
                                    : "Add Member"}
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

            {/* Members Table Heading */}
            <div className="section-header">
                <div>
                    <h2>
                        <Users size={20} />
                        Members List
                    </h2>
                    <p>View and manage registered library members.</p>
                </div>
            </div>

            {/* Search Members */}
            <div className="search-container">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search members by name..."
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                    }}
                />
            </div>

            {/* Members Table */}
            {loading ? (
                <div className="empty-state">
                    <p>Loading members...</p>
                </div>
            ) : error ? (
                <div className="empty-state">
                    <p>Unable to load members.</p>
                </div>
            ) : members.length === 0 ? (
                <div className="empty-state">
                    <Users size={38} />
                    <h3>No members found</h3>
                    <p>
                        {search
                            ? "Try another search term."
                            : "Add your first library member to get started."}
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Member Code</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Contact</th>
                                <th>Email</th>
                                <th>Member Type</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {members.map((member) => (
                                <tr key={member.member_id}>
                                    <td>
                                        <strong>{member.member_code}</strong>
                                    </td>

                                    <td>{member.name}</td>

                                    <td>{member.age ?? "-"}</td>

                                    <td>
                                        <span>
                                            <Phone size={14} />
                                            {member.contact || "-"}
                                        </span>
                                    </td>

                                    <td>
                                        <span>
                                            <Mail size={14} />
                                            {member.email || "-"}
                                        </span>
                                    </td>

                                    <td>
                                        <span>
                                            <GraduationCap size={15} />
                                            {member.member_type}
                                        </span>
                                    </td>

                                    <td className="table-actions">
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={() => handleEdit(member)}
                                        >
                                            <Pencil size={14} />
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() =>
                                                handleDelete(
                                                    member.member_id,
                                                    member.name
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
            )}

            {/* Pagination Controls */}
            {!loading && pagination.total_pages > 0 && (
                <div className="pagination-container">
                    <p>
                        Showing{" "}
                        {(pagination.page - 1) * pagination.per_page + 1}
                        {" "}to{" "}
                        {Math.min(
                            pagination.page * pagination.per_page,
                            pagination.total_records
                        )}
                        {" "}of {pagination.total_records} members
                    </p>

                    <div className="pagination-controls">

                        <button
                            type="button"
                            className="pagination-button"
                            disabled={!pagination.has_previous || loading}
                            onClick={() => setPage((previous) => previous - 1)}
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        {getPageNumbers().map((pageNumber) => (
                            <button
                                key={pageNumber}
                                type="button"
                                className={`pagination-number ${
                                    page === pageNumber ? "active" : ""
                                }`}
                                disabled={loading}
                                onClick={() => setPage(pageNumber)}
                            >
                                {pageNumber}
                            </button>
                        ))}

                        <button
                            type="button"
                            className="pagination-button"
                            disabled={!pagination.has_next || loading}
                            onClick={() => setPage((previous) => previous + 1)}
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
};

export default Members;
