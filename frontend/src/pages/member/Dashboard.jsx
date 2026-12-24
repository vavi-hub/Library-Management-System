import { useEffect, useState } from "react";
import {
    BookOpen,
    BookCheck,
    AlertTriangle,
    IndianRupee
} from "lucide-react";

import api from "../../api/axios";

const Dashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get("/member/dashboard");

                setDashboard(response.data.dashboard || {});
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load member dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    const statistics = [
        {
            title: "Total Borrowings",
            value: dashboard?.total_borrowings ?? 0,
            icon: BookOpen,
            color: "blue"
        },
        {
            title: "Active Borrowings",
            value: dashboard?.active_borrowings ?? 0,
            icon: BookCheck,
            color: "green"
        },
        {
            title: "Overdue Books",
            value: dashboard?.overdue_books ?? 0,
            icon: AlertTriangle,
            color: "orange"
        },
        {
            title: "Pending Fines",
            value: `₹${dashboard?.pending_fines ?? 0}`,
            icon: IndianRupee,
            color: "purple"
        }
    ];

    return (
        <div className="dashboard-page">

            <div className="page-heading">
                <div>
                    <h1>My Dashboard</h1>
                    <p>Track your borrowing activity and library account.</p>
                </div>
            </div>

            <div className="dashboard-stats">

                {statistics.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="stat-card" key={item.title}>

                            <div className={`stat-icon ${item.color}`}>
                                <Icon size={24} />
                            </div>

                            <div className="stat-details">
                                <p>{item.title}</p>
                                <h2>{item.value}</h2>
                            </div>

                        </div>
                    );
                })}

            </div>

        </div>
    );
};

export default Dashboard;