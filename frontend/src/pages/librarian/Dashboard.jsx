import { useEffect, useState } from "react";
import {
    BookOpen,
    Users,
    BookCheck,
    AlertTriangle
} from "lucide-react";

import api from "../../api/axios";

const Dashboard = () => {
    const [stats, setStats] = useState({
        total_books: 0,
        total_members: 0,
        active_borrowings: 0,
        overdue_borrowings: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get("/librarian/dashboard");

                setStats(response.data.dashboard || {
                    total_books: 0,
                    total_members: 0,
                    active_borrowings: 0,
                    overdue_borrowings: 0
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const cards = [
        {
            title: "Total Books",
            value: stats.total_books,
            icon: BookOpen,
            color: "blue"
        },
        {
            title: "Total Members",
            value: stats.total_members,
            icon: Users,
            color: "green"
        },
        {
            title: "Active Borrowings",
            value: stats.active_borrowings,
            icon: BookCheck,
            color: "purple"
        },
        {
            title: "Overdue Borrowings",
            value: stats.overdue_borrowings,
            icon: AlertTriangle,
            color: "orange"
        }
    ];

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <div className="dashboard-page">
            <div className="page-heading">
                <div>
                    <h1>Librarian Dashboard</h1>
                    <p>Overview of your library activities.</p>
                </div>
            </div>

            <div className="dashboard-stats">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="stat-card" key={card.title}>
                            <div className={`stat-icon ${card.color}`}>
                                <Icon size={24} />
                            </div>

                            <div className="stat-details">
                                <p>{card.title}</p>
                                <h2>{card.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Dashboard;