import { useEffect, useState } from "react";
import {
    BookOpen,
    BookCheck,
    CalendarDays,
    AlertTriangle
} from "lucide-react";
import api from "../../api/axios";

const IssuedBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBorrowings = async () => {
            try {
                const response = await api.get("/member/borrowings");

                setBorrowings(response.data.borrowings || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load issued books."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBorrowings();
    }, []);

    const activeBorrowings = borrowings.filter(
        (borrowing) => borrowing.return_date === null
    );

    const overdueCount = activeBorrowings.filter(
        (borrowing) => borrowing.status === "Overdue"
    ).length;

    if (loading) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>My Issued Books</h1>
                </div>
                <div className="empty-state">
                    <p>Loading issued books...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>My Issued Books</h1>
                </div>
                <div className="form-error">{error}</div>
            </div>
        );
    }

    return (
        <div className="books-page">
            <div className="page-heading">
                <div>
                    <h1>My Issued Books</h1>
                    <p>Track the books you have currently borrowed.</p>
                </div>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <BookOpen size={23} />
                    </div>
                    <div className="stat-details">
                        <p>Currently Issued</p>
                        <h2>{activeBorrowings.length}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <BookCheck size={23} />
                    </div>
                    <div className="stat-details">
                        <p>Returned Books</p>
                        <h2>{borrowings.length - activeBorrowings.length}</h2>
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
                        <CalendarDays size={20} />
                        Currently Borrowed
                    </h2>
                    <p>Your active borrowing records.</p>
                </div>
            </div>

            {activeBorrowings.length === 0 ? (
                <div className="empty-state">
                    <BookOpen size={38} />
                    <h3>No issued books</h3>
                    <p>You currently have no books borrowed from the library.</p>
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
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {activeBorrowings.map((borrowing) => (
                                <tr key={borrowing.borrowing_id}>
                                    <td>
                                        <strong>{borrowing.book_title}</strong>
                                    </td>
                                    <td>{borrowing.barcode}</td>
                                    <td>{borrowing.checkout_date}</td>
                                    <td>{borrowing.due_date}</td>
                                    <td>
                                        <span
                                            className={`status-badge ${
                                                borrowing.status === "Overdue"
                                                    ? "status-unavailable"
                                                    : "status-available"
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

export default IssuedBooks;