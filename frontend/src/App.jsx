import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/auth/Login";

import Register from "./pages/auth/Register";

// Temporary page component.
// We'll replace these placeholders with actual pages later.
const Placeholder = ({ title }) => {
    return <h1>{title}</h1>;
};

function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Default route */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                {/* Public routes */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Admin routes */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route
                        path="/admin/dashboard"
                        element={<Placeholder title="Admin Dashboard" />}
                    />
                </Route>

                {/* Librarian routes */}
                <Route element={<ProtectedRoute allowedRoles={["librarian"]} />}>
                    <Route
                        path="/librarian/dashboard"
                        element={<Placeholder title="Librarian Dashboard" />}
                    />
                </Route>

                {/* Member routes */}
                <Route element={<ProtectedRoute allowedRoles={["member"]} />}>
                    <Route
                        path="/member/dashboard"
                        element={<Placeholder title="Member Dashboard" />}
                    />
                </Route>

                {/* Unauthorized access */}
                <Route
                    path="/unauthorized"
                    element={<Placeholder title="403 - Unauthorized Access" />}
                />

                {/* Unknown routes */}
                <Route
                    path="*"
                    element={<Placeholder title="404 - Page Not Found" />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
