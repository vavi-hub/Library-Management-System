import { useEffect, useState } from "react";
import {
    BookPlus,
    Users,
    BookOpen,
    CalendarDays,
    Barcode,
    CheckCircle,
    AlertCircle
} from "lucide-react";
import api from "../../api/axios";

const IssueBooks = () => {
    const [members, setMembers] = useState([]);
    const [books, setBooks] = useState([]);

    const [memberId, setMemberId] = useState("");
    const [copyId, setCopyId] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch members and books.
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [membersResponse, booksResponse] = await Promise.all([
                    api.get("/librarian/members"),
                    api.get("/librarian/books")
                ]);

                setMembers(membersResponse.data.members || []);
                setBooks(booksResponse.data.books || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load members and books."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Get all available copies.
    const availableCopies = books.flatMap((book) =>
        (book.copies || [])
            .filter((copy) => copy.copy_status === "Available")
            .map((copy) => ({
                ...copy,
                bookTitle: book.title,
                bookCode: book.book_code
            }))
    );

    // Issue a book.
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!memberId || !copyId || !dueDate) {
            setError("Please fill in all fields.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await api.post("/librarian/borrow", {
                member_id: Number(memberId),
                copy_id: Number(copyId),
                due_date: dueDate
            });

            setSuccess(
                response.data.message || "Book issued successfully."
            );

            setMemberId("");
            setCopyId("");
            setDueDate("");

            // Refresh books to update available copies.
            const booksResponse = await api.get("/librarian/books");
            setBooks(booksResponse.data.books || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to issue the book."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Minimum due date is tomorrow.
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const minDueDate = [
        tomorrow.getFullYear(),
        String(tomorrow.getMonth() + 1).padStart(2, "0"),
        String(tomorrow.getDate()).padStart(2, "0")
    ].join("-");

    if (loading) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>Issue Books</h1>
                </div>

                <div className="empty-state">
                    <p>Loading members and books...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="books-page">
            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Issue Books</h1>
                    <p>Assign available book copies to registered members.</p>
                </div>
            </div>

            {/* Statistics */}
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users size={23} />
                    </div>

                    <div className="stat-details">
                        <p>Registered Members</p>
                        <h2>{members.length}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <BookOpen size={23} />
                    </div>

                    <div className="stat-details">
                        <p>Available Copies</p>
                        <h2>{availableCopies.length}</h2>
                    </div>
                </div>
            </div>

            {/* Success Message */}
            {success && (
                <div className="issue-message issue-success" role="status">
                    <CheckCircle size={20} />
                    <span>{success}</span>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="issue-message issue-error" role="alert">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Issue Book Form */}
            <form className="book-form issue-book-form" onSubmit={handleSubmit}>
                <div className="section-header">
                    <div>
                        <h2>
                            <BookPlus size={21} />
                            Issue Book Details
                        </h2>
                        <p>Select a member, book copy, and due date.</p>
                    </div>
                </div>

                <div className="form-grid">
                    {/* Member Selection */}
                    <div className="form-group">
                        <label htmlFor="member">
                            Select Member
                        </label>

                        <select
                            id="member"
                            value={memberId}
                            onChange={(event) =>
                                setMemberId(event.target.value)
                            }
                            required
                            disabled={submitting || members.length === 0}
                        >
                            <option value="">-- Select Member --</option>

                            {members.map((member) => (
                                <option
                                    key={member.member_id}
                                    value={member.member_id}
                                >
                                    {member.name} ({member.member_code})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Book Copy Selection */}
                    <div className="form-group">
                        <label htmlFor="copy">
                            Select Available Book Copy
                        </label>

                        <select
                            id="copy"
                            value={copyId}
                            onChange={(event) =>
                                setCopyId(event.target.value)
                            }
                            required
                            disabled={
                                submitting || availableCopies.length === 0
                            }
                        >
                            <option value="">-- Select Book Copy --</option>

                            {availableCopies.map((copy) => (
                                <option
                                    key={copy.copy_id}
                                    value={copy.copy_id}
                                >
                                    {copy.bookTitle} - {copy.bookCode} - {copy.barcode}
                                </option>
                            ))}
                        </select>

                        {availableCopies.length === 0 && (
                            <small className="field-hint">
                                No available book copies.
                            </small>
                        )}
                    </div>

                    {/* Due Date */}
                    <div className="form-group">
                        <label htmlFor="dueDate">
                            Due Date
                        </label>

                        <input
                            type="date"
                            id="dueDate"
                            value={dueDate}
                            min={minDueDate}
                            onChange={(event) =>
                                setDueDate(event.target.value)
                            }
                            required
                            disabled={submitting}
                        />

                        <small className="field-hint">
                            The due date must be at least tomorrow.
                        </small>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={
                            submitting ||
                            members.length === 0 ||
                            availableCopies.length === 0
                        }
                    >
                        <BookPlus size={18} />
                        {submitting ? "Issuing Book..." : "Issue Book"}
                    </button>
                </div>
            </form>

            {/* Information Section */}
            <div className="issue-info-card">
                <div className="issue-info-icon">
                    <Barcode size={23} />
                </div>

                <div>
                    <h3>Before issuing a book</h3>
                    <p>
                        Make sure the correct member and physical book copy
                        are selected. Each copy has a unique barcode used
                        to track borrowing and returning.
                    </p>
                </div>

                <CalendarDays size={25} className="issue-info-calendar" />
            </div>
        </div>
    );
};

export default IssueBooks;