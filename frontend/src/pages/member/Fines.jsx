import { useEffect, useState } from "react";
import {
    IndianRupee,
    Receipt,
    CircleCheck,
    Clock,
    Wallet,
    Search,
    AlertTriangle,
    CheckCircle,
    CreditCard,
} from "lucide-react";

import api from "../../api/axios";

const Fines = () => {
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [processingId, setProcessingId] = useState(null);

    // Fetch all fine records.
    useEffect(() => {
        const fetchFines = async () => {
            try {
                const response = await api.get("/librarian/fines");
                setFines(response.data.fines || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load fine records."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchFines();
    }, []);

    // Mark a pending fine as paid.
    const handleMarkAsPaid = async (fineId) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this fine as paid?"
        );

        if (!confirmed) return;

        setProcessingId(fineId);
        setError("");
        setSuccess("");

        try {
            const response = await api.put(
                `/librarian/fines/${fineId}/pay`
            );

            setFines((previousFines) =>
                previousFines.map((fine) =>
                    fine.fine_id === fineId
                        ? { ...fine, payment_status: "Paid" }
                        : fine
                )
            );

            setSuccess(
                response.data.message ||
                "Fine marked as paid successfully."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update fine payment status."
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Calculate fine statistics.
    const pendingFines = fines.filter(
        (fine) => fine.payment_status === "Pending"
    );

    const paidFines = fines.filter(
        (fine) => fine.payment_status === "Paid"
    );

    const pendingTotal = pendingFines.reduce(
        (total, fine) => total + Number(fine.fine_amount || 0),
        0
    );

    const paidTotal = paidFines.reduce(
        (total, fine) => total + Number(fine.fine_amount || 0),
        0
    );

    // Search and filter fine records.
    const filteredFines = fines.filter((fine) => {
        const searchTerm = search.toLowerCase();

        const matchesSearch =
            (fine.member_name || "").toLowerCase().includes(searchTerm) ||
            String(fine.borrowing_id).includes(searchTerm) ||
            String(fine.fine_id).includes(searchTerm);

        const matchesFilter =
            filter === "All" || fine.payment_status === filter;

        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="dashboard-page">
                <p>Loading fine records...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Fine Management</h1>
                    <p>
                        View and manage library fines and member payments.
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
                        <IndianRupee size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Pending Amount</h3>
                        <p>₹{pendingTotal.toFixed(2)}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <CircleCheck size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Paid Amount</h3>
                        <p>₹{paidTotal.toFixed(2)}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Clock size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Pending Fines</h3>
                        <p>{pendingFines.length}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Receipt size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Total Fine Records</h3>
                        <p>{fines.length}</p>
                    </div>
                </div>

            </div>

            {/* Fine Records Section */}
            <div className="section-header">
                <div>
                    <h2>
                        <Wallet size={20} />
                        Fine Records
                    </h2>
                    <p>
                        Review fine payments and update pending transactions.
                    </p>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="fine-toolbar">

                <div className="search-input-wrapper">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search member, borrowing ID or fine ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    className="fine-filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="All">All Records</option>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                </select>

            </div>

            {/* Fine Records Table */}
            <div className="table-container">

                {filteredFines.length === 0 ? (
                    <div className="empty-state">
                        <Receipt size={38} />
                        <h3>No fine records found</h3>
                        <p>
                            Try changing your search term or status filter.
                        </p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Fine ID</th>
                                <th>Borrowing ID</th>
                                <th>Member</th>
                                <th>Fine Amount</th>
                                <th>Payment Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredFines.map((fine) => (
                                <tr key={fine.fine_id}>
                                    <td>#{fine.fine_id}</td>

                                    <td>#{fine.borrowing_id}</td>

                                    <td>{fine.member_name}</td>

                                    <td>
                                        <strong>
                                            ₹{Number(
                                                fine.fine_amount || 0
                                            ).toFixed(2)}
                                        </strong>
                                    </td>

                                    <td>
                                        <span
                                            className={`status-badge ${
                                                fine.payment_status === "Paid"
                                                    ? "status-available"
                                                    : "status-unavailable"
                                            }`}
                                        >
                                            {fine.payment_status === "Paid" ? (
                                                <CircleCheck
                                                    size={13}
                                                    className="fine-status-icon"
                                                />
                                            ) : (
                                                <Clock
                                                    size={13}
                                                    className="fine-status-icon"
                                                />
                                            )}

                                            {fine.payment_status}
                                        </span>
                                    </td>

                                    <td>
                                        {fine.payment_status === "Pending" ? (
                                            <button
                                                type="button"
                                                className="fine-pay-button"
                                                onClick={() =>
                                                    handleMarkAsPaid(
                                                        fine.fine_id
                                                    )
                                                }
                                                disabled={
                                                    processingId !== null
                                                }
                                            >
                                                <CreditCard size={15} />

                                                {processingId === fine.fine_id
                                                    ? "Updating..."
                                                    : "Mark as Paid"}
                                            </button>
                                        ) : (
                                            <span className="fine-completed">
                                                <CheckCircle size={15} />
                                                Completed
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            </div>

            {/* Record Count */}
            <div className="borrowing-footer">
                Showing {filteredFines.length} of {fines.length} fine records
            </div>

        </div>
    );
};

export default Fines;