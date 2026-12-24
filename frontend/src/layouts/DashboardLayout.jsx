import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const DashboardLayout = ({ title, navigation }) => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-header">
                    <h2>Library System</h2>
                    <p>{title}</p>
                </div>

                <nav className="sidebar-navigation">

                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "nav-link active" : "nav-link"
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}

                </nav>

                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </aside>

            {/* Main Content */}
            <div className="main-section">

                <header className="topbar">
                    <h2>{title}</h2>

                    <div className="user-info">
                        <span>{user?.username}</span>
                        <span className="user-role">
                            {user?.role}
                        </span>
                    </div>
                </header>

                <main className="main-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default DashboardLayout;
