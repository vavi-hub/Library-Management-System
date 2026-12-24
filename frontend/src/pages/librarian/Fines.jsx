import { useEffect, useState } from "react";
import api from "../../api/axios";

const Fines = () => {
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [payingId, setPayingId] = useState(null);

    // Fetch all fines.
    useEffect(() => {
        const fetchFines = async () => {
            try {
                const response = await api.get("/librarian/fines");
                setFines(response.data.fines || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load fines."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchFines();
    }, []);

    // Mark a fine as paid.
    const handlePayment = async (fineId) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this fine as paid?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setPayingId(fineId);

        try {
            const response = await api.put(
                `/librarian/fines/${fineId}/pay`
            );

            setSuccess(
                response.data.message || "Fine marked as paid."
            );

            // Update the payment status locally.
            setFines((previousFines) =>
                previousFines.map((fine) =>
                    fine.fine_id === fineId
                        ? { ...fine, payment_status: "Paid" }
                        : fine
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update payment status."
            );
        } finally {
            setPayingId(null);
        }
    };

    // Search and filter fines.
    const filteredFines = fines.filter((fine) => {
        const searchTerm = search.toLowerCase();

        const matchesSearch =
            fine.member_name?.toLowerCase().includes(searchTerm) ||
            String(fine.borrowing_id).includes(searchTerm) ||
            String(fine.fine_id).includes(searchTerm);

        const matchesFilter =
            filter === "All" ||
            fine.payment_status === filter;

        return matchesSearch && matchesFilter;
    });

    const totalPending = fines
        .filter((fine) => fine.payment_status === "Pending")
        .reduce((total, fine) => total + fine.fine_amount, 0);

    if (loading) {
        return <p>Loading fines...</p>;
    }

    return (
        <div>
            <h1>Fine Management</h1>
            <p>View and manage library fine payments.</p>

            {error && (
                <p role="alert" style={{ color: "red" }}>
                    {error}
                </p>
            )}

            {success && (
                <p role="status" style={{ color: "green" }}>
                    {success}
                </p>
            )}

            <h3>
                Total Pending Fine: ₹{totalPending.toFixed(2)}
            </h3>

            <div>
                <input
                    type="text"
                    placeholder="Search member or borrowing ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="All">All Fines</option>
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                </select>
            </div>

            {filteredFines.length === 0 ? (
                <p>No fine records found.</p>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Fine ID</th>
                                <th>Borrowing ID</th>
                                <th>Member Name</th>
                                <th>Fine Amount</th>
                                <th>Payment Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredFines.map((fine) => (
                                <tr key={fine.fine_id}>
                                    <td>{fine.fine_id}</td>
                                    <td>{fine.borrowing_id}</td>
                                    <td>{fine.member_name}</td>
                                    <td>₹{fine.fine_amount.toFixed(2)}</td>
                                    <td>{fine.payment_status}</td>
                                    <td>
                                        {fine.payment_status === "Pending" ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePayment(fine.fine_id)
                                                }
                                                disabled={payingId !== null}
                                            >
                                                {payingId === fine.fine_id
                                                    ? "Updating..."
                                                    : "Mark as Paid"}
                                            </button>
                                        ) : (
                                            "Completed"
                                        )}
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

export default Fines;