import { useEffect, useState } from "react";
import {
    BookOpen,
    BookCheck,
    AlertTriangle,
    Search,
    ClipboardList,
    RotateCcw,
} from "lucide-react";

import api from "../../api/axios";

const Borrowings = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    useEffect(() => {
        const fetchBorrowings = async () => {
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

        fetchBorrowings();
    }, []);

    const getStatus = (borrowing) => {
        if (borrowing.return_date) {
            return "Returned";
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueDate = new Date(`${borrowing.due_date}T00:00:00`);

        if (dueDate < today) {
            return "Overdue";
        }

        return "Active";
    };

    // Summary calculations.
    const totalBorrowings = borrowings.length;

    const activeBorrowings = borrowings.filter(
        (borrowing) => getStatus(borrowing) === "Active"
    ).length;

    const overdueBorrowings = borrowings.filter(
        (borrowing) => getStatus(borrowing) === "Overdue"
    ).length;

    const returnedBorrowings = borrowings.filter(
        (borrowing) => getStatus(borrowing) === "Returned"
    ).length;

    // Search and filter records.
    const filteredBorrowings = borrowings.filter((borrowing) => {
        const status = getStatus(borrowing);
        const searchTerm = search.toLowerCase();

        const matchesSearch =
            (borrowing.member_name || "").toLowerCase().includes(searchTerm) ||
            (borrowing.book_title || "").toLowerCase().includes(searchTerm) ||
            String(borrowing.borrowing_id).includes(searchTerm);

        const matchesFilter =
            filter === "All" || status === filter;

        return matchesSearch && matchesFilter;
    });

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
                    <h1>Borrowing Records</h1>
                    <p>
                        View and track all issued and returned books.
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

            {/* Summary Cards */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <div className="stat-icon">
                        <ClipboardList size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Total Borrowings</h3>
                        <p>{totalBorrowings}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <BookCheck size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Active Borrowings</h3>
                        <p>{activeBorrowings}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Overdue Books</h3>
                        <p>{overdueBorrowings}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <RotateCcw size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Returned Books</h3>
                        <p>{returnedBorrowings}</p>
                    </div>
                </div>

            </div>

            {/* Borrowing Records Section */}
            <div className="section-header">
                <div>
                    <h2>All Borrowing Records</h2>
                    <p>Search and filter borrowing transactions.</p>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="borrowing-toolbar">

                <div className="search-input-wrapper">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search member, book or borrowing ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    className="borrowing-filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="All">All Records</option>
                    <option value="Active">Active</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Returned">Returned</option>
                </select>

            </div>

            {/* Records Table */}
            <div className="table-container">

                {filteredBorrowings.length === 0 ? (
                    <div className="empty-state">
                        <BookOpen size={38} />
                        <h3>No borrowing records found</h3>
                        <p>
                            Try changing your search term or status filter.
                        </p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Member</th>
                                <th>Book</th>
                                <th>Checkout Date</th>
                                <th>Due Date</th>
                                <th>Return Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBorrowings.map((borrowing) => {
                                const status = getStatus(borrowing);

                                return (
                                    <tr key={borrowing.borrowing_id}>
                                        <td>#{borrowing.borrowing_id}</td>

                                        <td>
                                            {borrowing.member_name}
                                        </td>

                                        <td>
                                            {borrowing.book_title}
                                        </td>

                                        <td>
                                            {borrowing.checkout_date}
                                        </td>

                                        <td>
                                            {borrowing.due_date}
                                        </td>

                                        <td>
                                            {borrowing.return_date || "Not returned"}
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    status === "Returned"
                                                        ? "status-available"
                                                        : status === "Overdue"
                                                            ? "status-unavailable"
                                                            : "status-borrowed"
                                                }`}
                                            >
                                                {status}
                                            </span>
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
                Showing {filteredBorrowings.length} of {totalBorrowings} records
            </div>

        </div>
    );
};

export default Borrowings;