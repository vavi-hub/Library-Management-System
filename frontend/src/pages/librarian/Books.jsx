import { useEffect, useState } from "react";
import { BookOpen, Library, CheckCircle } from "lucide-react";
import api from "../../api/axios";

const Books = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const response = await api.get("/librarian/books");
                setBooks(response.data.books || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load books."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBooks();
    }, []);

    if (loading) {
        return <p>Loading books...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    const totalCopies = books.reduce(
        (total, book) => total + (book.copies?.length || 0),
        0
    );

    const availableCopies = books.reduce(
        (total, book) =>
            total +
            (book.copies || []).filter(
                (copy) => copy.copy_status === "Available"
            ).length,
        0
    );

    return (
        <div className="books-page">

            <div className="page-heading">
                <div>
                    <h1>Library Books</h1>
                    <p>View books and monitor copy availability.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <BookOpen size={24} />
                    </div>

                    <div className="stat-details">
                        <p>Total Books</p>
                        <h2>{books.length}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <Library size={24} />
                    </div>

                    <div className="stat-details">
                        <p>Total Copies</p>
                        <h2>{totalCopies}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <CheckCircle size={24} />
                    </div>

                    <div className="stat-details">
                        <p>Available Copies</p>
                        <h2>{availableCopies}</h2>
                    </div>
                </div>

            </div>

            {/* Books Table */}
            <div className="section-header">
                <div>
                    <h2>Books Collection</h2>
                    <p>Complete list of registered library books.</p>
                </div>
            </div>

            {books.length === 0 ? (
                <div className="empty-state">
                    <BookOpen size={36} />
                    <p>No books found.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Book Code</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Publication Year</th>
                                <th>Total Copies</th>
                                <th>Available Copies</th>
                            </tr>
                        </thead>

                        <tbody>
                            {books.map((book) => {
                                const copies = book.copies || [];

                                const available = copies.filter(
                                    (copy) =>
                                        copy.copy_status === "Available"
                                ).length;

                                return (
                                    <tr key={book.book_id}>
                                        <td>{book.book_code}</td>
                                        <td>{book.title}</td>
                                        <td>{book.category_id}</td>

                                        <td>
                                            {book.publication_year || "N/A"}
                                        </td>

                                        <td>{copies.length}</td>

                                        <td>
                                            <span
                                                className={
                                                    available > 0
                                                        ? "status-badge status-available"
                                                        : "status-badge status-unavailable"
                                                }
                                            >
                                                {available}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
};

export default Books;