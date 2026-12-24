import { useEffect, useState } from "react";
import {
    Users,
    Search,
    UserRound,
    GraduationCap,
    BriefcaseBusiness,
    AlertTriangle,
    Mail,
    Phone,
    IdCard,
} from "lucide-react";

import api from "../../api/axios";

const Members = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Fetch all registered members.
    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const response = await api.get("/librarian/members");
                setMembers(response.data.members || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load members."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, []);

    // Filter members by name, member code, or email.
    const filteredMembers = members.filter((member) => {
        const searchTerm = search.toLowerCase();

        return (
            member.name?.toLowerCase().includes(searchTerm) ||
            member.member_code?.toLowerCase().includes(searchTerm) ||
            member.email?.toLowerCase().includes(searchTerm)
        );
    });

    // Calculate member statistics.
    const studentCount = members.filter(
        (member) => member.member_type === "Student"
    ).length;

    const teacherCount = members.filter(
        (member) => member.member_type === "Teacher"
    ).length;

    if (loading) {
        return (
            <div className="dashboard-page">
                <p>Loading members...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Library Members</h1>
                    <p>
                        View registered library members and their details.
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

            {/* Summary Cards */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Total Members</h3>
                        <p>{members.length}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <GraduationCap size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Students</h3>
                        <p>{studentCount}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <BriefcaseBusiness size={24} />
                    </div>
                    <div className="stat-details">
                        <h3>Teachers</h3>
                        <p>{teacherCount}</p>
                    </div>
                </div>

            </div>

            {/* Members Section */}
            <div className="section-header">
                <div>
                    <h2>Registered Members</h2>
                    <p>Search and view member information.</p>
                </div>
            </div>

            {/* Search */}
            <div className="member-search-section">
                <div className="search-input-wrapper">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search by name, member code, or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Members Table */}
            <div className="table-container">

                {filteredMembers.length === 0 ? (
                    <div className="empty-state">
                        <Users size={38} />
                        <h3>No members found</h3>
                        <p>
                            Try searching with a different name, code, or email.
                        </p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Member Code</th>
                                <th>Name</th>
                                <th>Contact</th>
                                <th>Email</th>
                                <th>Member Type</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredMembers.map((member) => (
                                <tr key={member.member_id}>
                                    <td>
                                        <div className="member-code-cell">
                                            <IdCard size={16} />
                                            {member.member_code}
                                        </div>
                                    </td>

                                    <td>
                                        <div className="member-name-cell">
                                            <UserRound size={16} />
                                            {member.name}
                                        </div>
                                    </td>

                                    <td>
                                        <div className="member-contact-cell">
                                            <Phone size={15} />
                                            {member.contact || "N/A"}
                                        </div>
                                    </td>

                                    <td>
                                        <div className="member-contact-cell">
                                            <Mail size={15} />
                                            {member.email || "N/A"}
                                        </div>
                                    </td>

                                    <td>
                                        <span
                                            className={`status-badge ${
                                                member.member_type === "Student"
                                                    ? "status-borrowed"
                                                    : "status-available"
                                            }`}
                                        >
                                            {member.member_type}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            </div>

            {/* Record Count */}
            <div className="borrowing-footer">
                Showing {filteredMembers.length} of {members.length} members
            </div>

        </div>
    );
};

export default Members;