import "./App.css";

import { Navigate, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Resources from "./pages/Resources";
import Academics from "./pages/Academics";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/Register";
import QuestionPapers from "./pages/QuestionPapers";
import AdminUsers from "./pages/AdminUsers";

function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    return isAuthenticated
        ? children
        : <Navigate to="/login" replace />;
}

function RoleProtectedRoute({ children, allowedRoles }) {
    const { user, isAuthenticated, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const hasPermission = allowedRoles.some((role) => {
        if (role === "admin") return user?.is_admin;
        if (role === "teacher") return user?.is_teacher;
        return false;
    });

    return hasPermission
        ? children
        : <Navigate to="/dashboard" replace />;
}

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to={isAuthenticated ? "/dashboard" : "/login"}
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/dashboard" replace />
                        : <Login />
                }
            />

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/resources"
                element={
                    <ProtectedRoute>
                        <Resources />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/academics"
                element={
                    <ProtectedRoute>
                        <Academics />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/analytics"
                element={
                    <RoleProtectedRoute allowedRoles={["admin", "teacher"]}>
                        <Analytics />
                    </RoleProtectedRoute>
                }
            />

            <Route
                path="/register"
                element={
                    isAuthenticated
                        ? <Navigate to="/dashboard" replace />
                        : <Register />
                }
            />

            <Route
                path="*"
                element={
                    <Navigate
                        to={isAuthenticated ? "/dashboard" : "/login"}
                        replace
                    />
                }
            />

            <Route
                path="/question-papers"
                element={
                    <ProtectedRoute>
                        <QuestionPapers />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/users"
                element={
                    <RoleProtectedRoute allowedRoles={["admin"]}>
                        <AdminUsers />
                    </RoleProtectedRoute>
                }
            />
        </Routes>
    );
}

export default App;