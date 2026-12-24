import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLayout from "./layouts/AdminLayout";
import LibrarianLayout from "./layouts/LibrarianLayout";
import MemberLayout from "./layouts/MemberLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Books from "./pages/admin/Books";
import Authors from "./pages/admin/Authors";
import Categories from "./pages/admin/Categories";
import Members from "./pages/admin/Members";
import Librarians from "./pages/admin/Librarians";
import LibrarianDashboard from "./pages/librarian/Dashboard";
import LibrarianBooks from "./pages/librarian/Books";
import IssueBooks from "./pages/librarian/IssueBooks";
import Borrowings from "./pages/librarian/Borrowings";
import ReturnBooks from "./pages/librarian/ReturnBooks";
import LibrarianMembers from "./pages/librarian/Members";
import Fines from "./pages/librarian/Fines";
import MemberDashboard from "./pages/member/Dashboard";
import MemberBooks from "./pages/member/Books";
import IssuedBooks from "./pages/member/IssuedBooks";
import History from "./pages/member/History";
import MemberFines from "./pages/member/Fines";
import MemberProfile from "./pages/member/Profile";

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
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route
                            index
                            element={<Navigate to="dashboard" replace />}
                        />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="books" element={<Books />} />
                        <Route path="authors" element={<Authors />} />
                        <Route path="categories" element={<Categories />} />
                        <Route path="members" element={<Members />} />
                        <Route path="librarians" element={<Librarians />} />
                    </Route>
                </Route>

                {/* Librarian routes */}
                <Route element={<ProtectedRoute allowedRoles={["librarian"]} />}>
                    <Route path="/librarian" element={<LibrarianLayout />}>
                        <Route
                            index
                            element={<Navigate to="dashboard" replace />}
                        />
                        <Route path="dashboard" element={<LibrarianDashboard />} />
                        <Route path="books" element={<LibrarianBooks />} />
                        <Route path="issue-books" element={<IssueBooks />} />
                        <Route path="borrowings" element={<Borrowings />} />
                        <Route path="return-books" element={<ReturnBooks />}/>
                        <Route path="members" element={<LibrarianMembers />} />
                        <Route path="fines" element={<Fines />} />
                    </Route>
                </Route>

                {/* Member routes */}
                <Route element={<ProtectedRoute allowedRoles={["member"]} />}>
                    <Route path="/member" element={<MemberLayout />}>
                        <Route
                            index
                            element={<Navigate to="dashboard" replace />}
                        />
                        
                        <Route path="dashboard" element={<MemberDashboard />} />
                        <Route path="books" element={<MemberBooks />} />
                        <Route path="issued-books" element={<IssuedBooks />} />
                        <Route path="history" element={<History />} />
                        <Route path="fines" element={<MemberFines />} />
                        <Route path="profile" element={<MemberProfile />} />
                    </Route>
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
