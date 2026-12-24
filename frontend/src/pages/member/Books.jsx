import { useEffect, useState } from "react";
import { Search, BookOpen, Library } from "lucide-react";
import api from "../../api/axios";

const Books = () => {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch books when the page loads.
    useEffect(() => {
        const loadBooks = async () => {
            try {
                const response = await api.get("/member/books");

                setBooks(response.data.books || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load books."
                );
            } finally {
                setLoading(false);
            }
        };

        loadBooks();
    }, []);

    // Fetch books when the user searches.
    const fetchBooks = async (searchValue = "") => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/member/books", {
                params: {
                    search: searchValue
                }
            });

            setBooks(response.data.books || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load books."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchBooks(search);
    };

    return (
        <div className="books-page">
            <div className="page-heading">
                <div>
                    <h1>Browse Books</h1>
                    <p>Search and explore books available in the library.</p>
                </div>
            </div>

            <div className="member-search-section">
                <form className="member-search-form" onSubmit={handleSearch}>
                    <div className="search-input-wrapper">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search books by title..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="primary-button">
                        Search
                    </button>
                </form>
            </div>

            <div className="section-header">
                <div>
                    <h2>
                        <BookOpen size={20} />
                        Available Books
                    </h2>
                    <p>{books.length} books found</p>
                </div>
            </div>

            {loading && (
                <div className="empty-state">
                    <p>Loading books...</p>
                </div>
            )}

            {error && (
                <div className="form-error">
                    {error}
                </div>
            )}

            {!loading && !error && books.length === 0 && (
                <div className="empty-state">
                    <Library size={38} />
                    <h3>No books found</h3>
                    <p>Try searching with a different title.</p>
                </div>
            )}

            {!loading && !error && books.length > 0 && (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Book Code</th>
                                <th>Title</th>
                                <th>Publication Year</th>
                                <th>Available Copies</th>
                            </tr>
                        </thead>

                        <tbody>
                            {books.map((book) => (
                                <tr key={book.book_id}>
                                    <td>{book.book_code}</td>
                                    <td>
                                        <strong>{book.title}</strong>
                                    </td>
                                    <td>
                                        {book.publication_year || "N/A"}
                                    </td>
                                    <td>
                                        <span className="status-badge status-available">
                                            {book.available_copies}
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

export default Books;