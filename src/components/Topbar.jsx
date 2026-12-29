import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Search,
    Bell,
    ChevronDown,
    UserRound,
    LogOut
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Topbar() {
    const { user, logout } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const navigate = useNavigate();

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const MEDIA_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

    const picture = user?.profile_picture
        ? user.profile_picture.startsWith("http")
            ? user.profile_picture
            : `${MEDIA_BASE_URL}${user.profile_picture}`
        : null;

    const fullName = user?.first_name
        ? `${user.first_name} ${user.last_name || ""}`.trim()
        : user?.username || "User";

    const initials = fullName.charAt(0).toUpperCase();

    const role = user?.is_admin
        ? "Administrator"
        : user?.is_teacher || user?.is_staff
            ? "Teacher"
            : "Student";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="topbar">
            <div className="breadcrumb">
                Workspace <span>/</span> Overview
            </div>

            <div className="topbar-actions">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search anything..."
                    />
                </div>

                <button
                    className="icon-button"
                    aria-label="Notifications"
                >
                    <Bell size={20} />
                </button>

                <div className="user-menu-wrapper">
                    <button
                        className="user-menu"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        aria-expanded={dropdownOpen}
                    >
                        <div className="user-avatar">
                            {picture ? (
                                <img src={picture} alt={fullName} />
                            ) : (
                                initials
                            )}
                        </div>

                        <div className="user-menu-info">
                            <strong>{fullName}</strong>
                            <small>{role}</small>
                        </div>

                        <ChevronDown size={16} />
                    </button>

                    {dropdownOpen && (
                        <div className="user-dropdown">
                            <Link
                                to="/profile"
                                onClick={() => setDropdownOpen(false)}
                            >
                                <UserRound size={17} />
                                My Profile
                            </Link>

                            <button onClick={handleLogout}>
                                <LogOut size={17} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Topbar;