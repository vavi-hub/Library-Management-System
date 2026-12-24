import { useEffect, useState } from "react";
import {
    Users,
    UserRound,
    BookOpen,
    Copy,
    Tags
} from "lucide-react";

import api from "../../api/axios";

const AdminDashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get("/admin/dashboard");
                setDashboard(response.data.dashboard);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load dashboard data."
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

    if (!dashboard) {
        return <p>No dashboard data available.</p>;
    }

    const statistics = [
        {
            title: "Total Members",
            value: dashboard.total_members,
            icon: Users,
            color: "blue"
        },
        {
            title: "Total Librarians",
            value: dashboard.total_librarians,
            icon: UserRound,
            color: "green"
        },
        {
            title: "Total Books",
            value: dashboard.total_books,
            icon: BookOpen,
            color: "purple"
        },
        {
            title: "Total Copies",
            value: dashboard.total_copies,
            icon: Copy,
            color: "orange"
        },
        {
            title: "Total Categories",
            value: dashboard.total_categories,
            icon: Tags,
            color: "pink"
        }
    ];

    return (
        <div className="dashboard-page">
            <div className="page-heading">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p>Monitor and manage your library system.</p>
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
                                <h2>{item.value ?? 0}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AdminDashboard;