import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    BookOpen,
    GraduationCap,
    ChartNoAxesCombined,
    UserRound,
    LogOut,
    FileText,
    ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const { logout, user } = useAuth();

    const isAdmin = user?.is_admin;
    const isTeacher = user?.is_teacher;

    const navigation = [
        {
            name: "Overview",
            path: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "Academics",
            path: "/academics",
            icon: GraduationCap,
        },
        {
            name: "Resources",
            path: "/resources",
            icon: BookOpen,
        },
        {
            name: "PYQ Papers",
            path: "/question-papers",
            icon: FileText,
        },
        ...(isAdmin || isTeacher
            ? [
                {
                    name: "Analytics",
                    path: "/analytics",
                    icon: ChartNoAxesCombined,
                },
            ]
            : []),
        {
            name: "My Profile",
            path: "/profile",
            icon: UserRound,
        },
        ...(isAdmin
            ? [
                {
                    name: "Admin Management",
                    path: "/admin/users",
                    icon: ShieldCheck,
                },
            ]
            : []),
    ];

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">
                    <BookOpen size={25} />
                </div>

                <div className="brand-text">
                    <h2>smart<span>.</span></h2>
                    <small>STUDENT LEARNING PORTAL</small>
                </div>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-heading">WORKSPACE</p>

                <nav className="sidebar-nav">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={19} strokeWidth={1.8} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-note">
                    <span className="note-icon">✦</span>
                    <h4>A little every day.</h4>
                    <p>A lot over time.</p>
                </div>

                <button
                    className="logout-button"
                    onClick={logout}
                >
                    <LogOut size={18} />
                    <span>Sign out</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;