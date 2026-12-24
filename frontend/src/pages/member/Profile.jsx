import { useEffect, useState } from "react";
import {
    UserRound,
    IdCard,
    User,
    Mail,
    Phone,
    CalendarDays,
    Users,
    Hash,
    GraduationCap
} from "lucide-react";
import api from "../../api/axios";

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/member/profile");

                setProfile(response.data.profile || null);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>My Profile</h1>
                </div>
                <div className="empty-state">
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>My Profile</h1>
                </div>
                <div className="form-error">{error}</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="books-page">
                <div className="page-heading">
                    <h1>My Profile</h1>
                </div>
                <div className="empty-state">
                    <UserRound size={38} />
                    <h3>Profile not available</h3>
                    <p>Profile information could not be found.</p>
                </div>
            </div>
        );
    }

    const details = [
        {
            label: "Username",
            value: profile.username,
            icon: User
        },
        {
            label: "Member ID",
            value: profile.member_id,
            icon: Hash
        },
        {
            label: "Member Code",
            value: profile.member_code,
            icon: IdCard
        },
        {
            label: "Full Name",
            value: profile.name,
            icon: UserRound
        },
        {
            label: "Email Address",
            value: profile.email,
            icon: Mail
        },
        {
            label: "Contact Number",
            value: profile.contact,
            icon: Phone
        },
        {
            label: "Age",
            value: profile.age,
            icon: CalendarDays
        },
        {
            label: "Member Type",
            value: profile.member_type,
            icon: GraduationCap
        },
        {
            label: "Registration Date",
            value: profile.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : "N/A",
            icon: CalendarDays
        }
    ];

    return (
        <div className="books-page">
            <div className="page-heading">
                <div>
                    <h1>My Profile</h1>
                    <p>View your personal and library membership information.</p>
                </div>
            </div>

            <div className="profile-card">
                <div className="profile-header">
                    <div className="profile-avatar">
                        <UserRound size={38} />
                    </div>

                    <div className="profile-header-info">
                        <h2>{profile.name || profile.username}</h2>
                        <p>{profile.email || "No email available"}</p>

                        <span className="profile-member-badge">
                            {profile.member_type || "Library Member"}
                        </span>
                    </div>
                </div>

                <div className="profile-section-heading">
                    <Users size={20} />
                    <h3>Personal Information</h3>
                </div>

                <div className="profile-details-grid">
                    {details.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div className="profile-item" key={item.label}>
                                <div className="profile-item-icon">
                                    <Icon size={19} />
                                </div>

                                <div>
                                    <p className="profile-item-label">
                                        {item.label}
                                    </p>

                                    <h4>{item.value ?? "N/A"}</h4>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Profile;