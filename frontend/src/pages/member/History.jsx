import { useEffect, useState } from "react";
import {
    History as HistoryIcon,
    BookOpen,
    BookCheck,
    AlertTriangle
} from "lucide-react";
import api from "../../api/axios";

const History = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get("/member/borrowings");

                setBorrowings(response.data.borrowings || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load borrowing history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const returnedCount = borrowings.filter(
        (borrowing) => borrowing.return_date !== null
    ).length;

    const activeCount = borrowings.length - returnedCount;

    const overdueCount = borrowings.filter(
        (borrowing) =>
            borrowing.return_date === null &&
            borrowing.status === "Overdue"
    ).length;

    if (loading) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>Borrowing History</h1>
                </div>
                <div className="empty-state">
                    <p>Loading borrowing history...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>Borrowing History</h1>
                </div>
                <div className="form-error">{error}</div>
            </div>
        );
    }

    return (
        <div className="books-page">
            <div className="page-heading">
                <div>
                    <h1>Borrowing History</h1>
                    <p>View all your past and current borrowing records.</p>
                </div>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <HistoryIcon size={23} />
                    </div>
                    <div className="stat-details">
                        <p>Total Borrowings</p>
                        <h2>{borrowings.length}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <BookCheck size={23} />
                    </div>
                    <div className="stat-details">
                        <p>Returned Books</p>
                        <h2>{returnedCount}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon red">
                        <AlertTriangle size={23} />
                    </div>
                    <div className="stat-details">
                        <p>Overdue Books</p>
                        <h2>{overdueCount}</h2>
                    </div>
                </div>
            </div>

            <div className="section-header">
                <div>
                    <h2>
                        <BookOpen size={20} />
                        All Borrowing Records
                    </h2>
                    <p>
                        {activeCount} active and {returnedCount} returned records.
                    </p>
                </div>
            </div>

            {borrowings.length === 0 ? (
                <div className="empty-state">
                    <HistoryIcon size={38} />
                    <h3>No borrowing records</h3>
                    <p>Your borrowing history will appear here.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Barcode</th>
                                <th>Checkout Date</th>
                                <th>Due Date</th>
                                <th>Return Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {borrowings.map((borrowing) => (
                                <tr key={borrowing.borrowing_id}>
                                    <td>
                                        <strong>{borrowing.book_title}</strong>
                                    </td>
                                    <td>{borrowing.barcode}</td>
                                    <td>{borrowing.checkout_date}</td>
                                    <td>{borrowing.due_date}</td>
                                    <td>
                                        {borrowing.return_date || "Not returned"}
                                    </td>
                                    <td>
                                        <span
                                            className={`status-badge ${
                                                borrowing.status === "Returned"
                                                    ? "status-available"
                                                    : borrowing.status === "Overdue"
                                                        ? "status-unavailable"
                                                        : "status-borrowed"
                                            }`}
                                        >
                                            {borrowing.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default History;