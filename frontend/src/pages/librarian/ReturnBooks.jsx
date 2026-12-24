import { useEffect, useState } from "react";
import {
    BookOpen,
    BookCheck,
    AlertTriangle,
    Search,
    RotateCcw,
    CalendarDays,
    UserRound,
    CheckCircle,
} from "lucide-react";

import api from "../../api/axios";

const ReturnBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [returningId, setReturningId] = useState(null);

    // Fetch borrowing records.
    useEffect(() => {
        const loadBorrowings = async () => {
            try {
                const response = await api.get("/librarian/borrowings");
                setBorrowings(response.data.borrowings || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load borrowing records."
                );
            } finally {
                setLoading(false);
            }
        };

        loadBorrowings();
    }, []);

    // Return a borrowed book.
    const handleReturn = async (borrowingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to return this book?"
        );

        if (!confirmed) return;

        setReturningId(borrowingId);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/librarian/return/${borrowingId}`
            );

            setSuccess(
                response.data.message ||
                "Book returned successfully."
            );

            // Refresh borrowing records.
            const updatedResponse = await api.get(
                "/librarian/borrowings"
            );

            setBorrowings(updatedResponse.data.borrowings || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to return the book."
            );
        } finally {
            setReturningId(null);
        }
    };

    // Show only books that have not been returned.
    const activeBorrowings = borrowings.filter(
        (borrowing) => borrowing.return_date === null
    );

    // Calculate overdue records.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueBorrowings = activeBorrowings.filter((borrowing) => {
        const dueDate = new Date(`${borrowing.due_date}T00:00:00`);
        return dueDate < today;
    });

    // Search by member name or book title.
    const filteredBorrowings = activeBorrowings.filter((borrowing) => {
        const searchTerm = search.toLowerCase();

        return (
            borrowing.member_name?.toLowerCase().includes(searchTerm) ||
            borrowing.book_title?.toLowerCase().includes(searchTerm)
        );
    });

    const getStatus = (borrowing) => {
        const dueDate = new Date(`${borrowing.due_date}T00:00:00`);

        return dueDate < today ? "Overdue" : "Active";
    };

    if (loading) {
        return (
            <div className="dashboard-page">
                <p>Loading borrowing records...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Return Books</h1>
                    <p>
                        Manage books currently borrowed by library members.
                    </p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="issue-message issue-error" role="alert">
                    <AlertTriangle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="issue-message issue-success" role="status">
                    <CheckCircle size={18} />
                    <span>{success}</span>
                </div>
            )}

            {/* Summary Cards */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <div className="stat-icon">
                        <BookOpen size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Active Borrowings</h3>
                        <p>{activeBorrowings.length}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Overdue Books</h3>
                        <p>{overdueBorrowings.length}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <RotateCcw size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Currently Returning</h3>
                        <p>{returningId !== null ? 1 : 0}</p>
                    </div>
                </div>

            </div>

            {/* Return Books Section */}
            <div className="section-header">
                <div>
                    <h2>Active Borrowings</h2>
                    <p>
                        Find a borrowing record and process its return.
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="return-search">
                <div className="search-input-wrapper">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search by member name or book title..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Borrowing Table */}
            <div className="table-container">

                {filteredBorrowings.length === 0 ? (
                    <div className="empty-state">
                        <BookCheck size={38} />
                        <h3>No active borrowing records found</h3>
                        <p>
                            Try another search term or check back later.
                        </p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Member</th>
                                <th>Book</th>
                                <th>Checkout Date</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBorrowings.map((borrowing) => {
                                const status = getStatus(borrowing);
                                const isReturning =
                                    returningId === borrowing.borrowing_id;

                                return (
                                    <tr key={borrowing.borrowing_id}>
                                        <td>
                                            <div className="return-member-cell">
                                                <UserRound size={16} />
                                                <span>
                                                    {borrowing.member_name}
                                                </span>
                                            </div>
                                        </td>

                                        <td>{borrowing.book_title}</td>

                                        <td>
                                            <div className="return-date-cell">
                                                <CalendarDays size={15} />
                                                {borrowing.checkout_date}
                                            </div>
                                        </td>

                                        <td>
                                            {borrowing.due_date}
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    status === "Overdue"
                                                        ? "status-unavailable"
                                                        : "status-borrowed"
                                                }`}
                                            >
                                                {status}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="return-button"
                                                onClick={() =>
                                                    handleReturn(
                                                        borrowing.borrowing_id
                                                    )
                                                }
                                                disabled={
                                                    returningId !== null
                                                }
                                            >
                                                <RotateCcw size={15} />
                                                {isReturning
                                                    ? "Returning..."
                                                    : "Return Book"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}

            </div>

            {/* Record Count */}
            <div className="borrowing-footer">
                Showing {filteredBorrowings.length} of{" "}
                {activeBorrowings.length} active records
            </div>

        </div>
    );
};

export default ReturnBooks;