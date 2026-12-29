import { useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    Pencil,
    Trash2,
    X,
    ShieldCheck,
    GraduationCap,
    UserRound,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import "../styles/adminusers.css";

const emptyForm = {
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    role: "student",
    department: "",
    academic_year: "",
    is_active: true,
};

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchUsers = async () => {
        try {
            const response = await api.get("/accounts/admin/users/");
            const data = response.data;
            setUsers(Array.isArray(data) ? data : data.results || []);
        } catch (err) {
            setError("Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter((user) => {
        const query = search.toLowerCase();

        const matchesSearch = [
            user.username,
            user.first_name,
            user.last_name,
            user.email,
        ].some((value) => (value || "").toLowerCase().includes(query));

        const matchesRole =
            roleFilter === "all" ||
            user.role_display?.toLowerCase() === roleFilter;

        return matchesSearch && matchesRole;
    });

    const openAdd = () => {
        setEditing(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setModal(true);
    };

    const openEdit = (user) => {
        setEditing(user);

        setForm({
            username: user.username || "",
            first_name: user.first_name || "",
            last_name: user.last_name || "",
            email: user.email || "",
            password: "",
            role: user.role_display?.toLowerCase() || "student",
            department: user.department_display || "",
            academic_year: user.academic_year_display || "",
            is_active: user.is_active,
        });

        setError("");
        setSuccess("");
        setModal(true);
    };

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSave = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = { ...form };

            if (!payload.password) {
                delete payload.password;
            }

            if (editing) {
                await api.patch(
                    `/accounts/admin/users/${editing.id}/`,
                    payload
                );
            } else {
                await api.post("/accounts/admin/users/", payload);
            }

            setModal(false);
            setEditing(null);

            setSuccess(
                editing
                    ? "User updated successfully."
                    : "User created successfully."
            );

            await fetchUsers();
        } catch (err) {
            const data = err.response?.data;

            setError(
                data && typeof data === "object"
                    ? Object.entries(data)
                        .map(([key, value]) =>
                            `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                        )
                        .join(" | ")
                    : "Unable to save user. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${user.username}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(`/accounts/admin/users/${user.id}/`);
            setSuccess("User deleted successfully.");
            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this user."
            );
        }
    };

    const students = users.filter(
        (user) => user.role_display === "Student"
    ).length;

    const teachers = users.filter(
        (user) => user.role_display === "Teacher"
    ).length;

    const admins = users.filter(
        (user) => user.role_display === "Admin"
    ).length;

    return (
        <MainLayout>
            <div className="admin-users-page">

                <div className="page-heading admin-users-heading">
                    <div>
                        <h1>
                            Admin Management<span>.</span>
                        </h1>
                        <p>
                            Manage registered students, teachers and administrators.
                        </p>
                    </div>

                    <button
                        className="admin-primary-button"
                        onClick={openAdd}
                    >
                        <UserPlus size={17} />
                        Add User
                    </button>
                </div>

                {error && !modal && (
                    <p className="admin-feedback error">{error}</p>
                )}

                {success && (
                    <p className="admin-feedback success">{success}</p>
                )}

                <div className="admin-user-stats">
                    <div className="admin-stat-card">
                        <div className="admin-stat-icon">
                            <Users size={21} />
                        </div>
                        <div>
                            <span>Total Users</span>
                            <strong>{users.length}</strong>
                        </div>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon">
                            <GraduationCap size={21} />
                        </div>
                        <div>
                            <span>Students</span>
                            <strong>{students}</strong>
                        </div>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon">
                            <UserRound size={21} />
                        </div>
                        <div>
                            <span>Teachers</span>
                            <strong>{teachers}</strong>
                        </div>
                    </div>

                    <div className="admin-stat-card">
                        <div className="admin-stat-icon">
                            <ShieldCheck size={21} />
                        </div>
                        <div>
                            <span>Admins</span>
                            <strong>{admins}</strong>
                        </div>
                    </div>
                </div>

                <section className="admin-users-section">
                    <div className="admin-users-section-heading">
                        <div>
                            <h2>Registered Users</h2>
                            <p>View and manage portal accounts.</p>
                        </div>
                        <span>{filteredUsers.length} users</span>
                    </div>

                    <div className="admin-users-filters">
                        <div className="admin-user-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder="Search by name, username or email..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </div>

                        <select
                            value={roleFilter}
                            onChange={(event) => setRoleFilter(event.target.value)}
                        >
                            <option value="all">All Roles</option>
                            <option value="student">Students</option>
                            <option value="teacher">Teachers</option>
                            <option value="admin">Admins</option>
                        </select>
                    </div>

                    {loading ? (
                        <p className="admin-empty-state">Loading users...</p>
                    ) : filteredUsers.length === 0 ? (
                        <div className="admin-empty-state">
                            No users found.
                        </div>
                    ) : (
                        <div className="admin-users-table-wrapper">
                            <table className="admin-users-table">
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>
                                                <div className="admin-user-identity">
                                                    <div className="admin-user-avatar">
                                                        {(user.first_name || user.username)
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <strong>
                                                            {user.first_name || user.username}{" "}
                                                            {user.last_name}
                                                        </strong>
                                                        <span>@{user.username}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{user.email || "—"}</td>

                                            <td>
                                                <span className={`admin-role-badge ${user.role_display?.toLowerCase()}`}>
                                                    {user.role_display}
                                                </span>
                                            </td>

                                            <td>{user.department_display || "—"}</td>

                                            <td>
                                                <span className={`admin-status ${user.is_active ? "active" : "inactive"}`}>
                                                    {user.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-user-actions">
                                                    <button
                                                        title="Edit user"
                                                        onClick={() => openEdit(user)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        title="Delete user"
                                                        className="danger"
                                                        onClick={() => handleDelete(user)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {modal && (
                    <div
                        className="admin-modal-overlay"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) {
                                setModal(false);
                            }
                        }}
                    >
                        <div className="admin-edit-modal">
                            <div className="admin-modal-header">
                                <div>
                                    <h2>
                                        {editing ? "Edit User" : "Add New User"}
                                    </h2>
                                    <p>
                                        Enter the account information below.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="admin-modal-close"
                                    onClick={() => setModal(false)}
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <form onSubmit={handleSave}>
                                <div className="admin-form-grid">
                                    <div className="admin-form-field">
                                        <label>Username</label>
                                        <input
                                            name="username"
                                            value={form.username}
                                            onChange={handleChange}
                                            required
                                            disabled={!!editing}
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>Email</label>
                                        <input
                                            name="email"
                                            type="email"
                                            value={form.email}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>First Name</label>
                                        <input
                                            name="first_name"
                                            value={form.first_name}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>Last Name</label>
                                        <input
                                            name="last_name"
                                            value={form.last_name}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>Role</label>
                                        <select
                                            name="role"
                                            value={form.role}
                                            onChange={handleChange}
                                        >
                                            <option value="student">Student</option>
                                            <option value="teacher">Teacher</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>

                                    <div className="admin-form-field">
                                        <label>Department</label>
                                        <input
                                            name="department"
                                            value={form.department}
                                            onChange={handleChange}
                                            placeholder="e.g. Computer Science"
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>Academic Year</label>
                                        <input
                                            name="academic_year"
                                            value={form.academic_year}
                                            onChange={handleChange}
                                            placeholder="e.g. 2026-2027"
                                        />
                                    </div>

                                    <div className="admin-form-field">
                                        <label>
                                            {editing
                                                ? "New Password (optional)"
                                                : "Password"}
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            required={!editing}
                                            autoComplete="new-password"
                                        />
                                    </div>
                                </div>

                                {editing && (
                                    <label className="admin-active-toggle">
                                        <input
                                            type="checkbox"
                                            name="is_active"
                                            checked={form.is_active}
                                            onChange={handleChange}
                                        />
                                        Account is active
                                    </label>
                                )}

                                {error && (
                                    <p className="admin-feedback error">
                                        {error}
                                    </p>
                                )}

                                <div className="admin-modal-actions">
                                    <button
                                        type="button"
                                        className="admin-cancel-button"
                                        onClick={() => setModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="admin-primary-button"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editing
                                                ? "Save Changes"
                                                : "Create User"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </MainLayout>
    );
}

export default AdminUsers;