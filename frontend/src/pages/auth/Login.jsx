import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const Login = () => {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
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
                member: "/member/dashboard"
            };

            navigate(dashboardRoutes[role] || "/unauthorized", {
                replace: true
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
        <div>
            <h1>Library Management System</h1>
            <h2>Login</h2>

            <form onSubmit={handleSubmit}>

                <div>
                    <label htmlFor="username">Username</label>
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

                <div>
                    <label htmlFor="password">Password</label>
                    <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                    />

                    <button
                        type="button"
                        onClick={() => setShowPassword((previous) => !previous)}
                    >
                        {showPassword ? "Hide" : "Show"}
                    </button>
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>
        </div>
    );
};

export default Login;
