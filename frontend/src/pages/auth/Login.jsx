import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    Eye,
    EyeOff,
    Library,
    LockKeyhole,
    UserRound,
    ArrowRight,
    AlertCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.username.trim() || !formData.password) {
            setError("Please enter both username and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await login(
                formData.username.trim(),
                formData.password
            );

            const role = response.user.role;

            const dashboardRoutes = {
                admin: "/admin/dashboard",
                librarian: "/librarian/dashboard",
                member: "/member/dashboard",
            };

            navigate(dashboardRoutes[role] || "/unauthorized", {
                replace: true,
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            {/* Left Welcome Section */}
            <div className="auth-welcome">

                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <Library size={28} />
                    </div>

                    <span>Library Management System</span>
                </div>

                <div className="auth-welcome-content">
                    <div className="auth-illustration">
                        <BookOpen size={90} strokeWidth={1.3} />
                    </div>

                    <h1>
                        Your Library,
                        <br />
                        <span>One Click Away.</span>
                    </h1>

                    <p>
                        Access your library workspace to manage books,
                        members, borrowings, and more.
                    </p>

                    <div className="auth-features">
                        <div>
                            <BookOpen size={18} />
                            <span>Manage library resources</span>
                        </div>

                        <div>
                            <UsersIcon />
                            <span>Organize member records</span>
                        </div>

                        <div>
                            <LockKeyhole size={18} />
                            <span>Role-based secure access</span>
                        </div>
                    </div>
                </div>

                <div className="auth-welcome-footer">
                    Library Management System
                </div>

            </div>

            {/* Right Login Section */}
            <div className="auth-form-section">

                <div className="auth-form-container">

                    <div className="auth-mobile-brand">
                        <Library size={30} />
                        <span>Library Management System</span>
                    </div>

                    <div className="auth-heading">
                        <h2>Welcome Back!</h2>
                        <p>
                            Enter your credentials to access your account.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">

                        {/* Username */}
                        <div className="auth-input-group">
                            <label htmlFor="username">
                                Username
                            </label>

                            <div className="auth-input-wrapper">
                                <UserRound size={19} />

                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="auth-input-group">
                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="auth-error" role="alert">
                                <AlertCircle size={18} />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            className="auth-submit-button"
                            disabled={loading}
                        >
                            {loading ? (
                                "Logging in..."
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="auth-bottom-text">
                        <LockKeyhole size={15} />
                        <span>Your account is protected by secure authentication.</span>
                    </div>

                </div>

            </div>

        </div>
    );
};

// Small icon component.
const UsersIcon = () => (
    <UserRound size={18} />
);

export default Login;