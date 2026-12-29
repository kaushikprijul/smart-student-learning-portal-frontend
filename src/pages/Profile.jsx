import { useEffect, useState } from "react";
import {
    User, Mail, BookOpen, GraduationCap, Briefcase,
    FileText, Lock, Save, Camera, ChevronDown,
    ChevronUp, Calendar, X
} from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";

const getList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
};

function Profile() {
    const [profile, setProfile] = useState(null);
    const [resources, setResources] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [passwords, setPasswords] = useState({
        old_password: "",
        new_password: "",
        confirm_password: "",
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get("/accounts/profile/");
                console.log("PROFILE PICTURE URL:", response.data.profile_picture);
                setProfile(response.data);

                const [resourceResult, subjectResult] = await Promise.allSettled([
                    api.get("/resources/"),
                    api.get("/academics/subjects/"),
                ]);

                if (resourceResult.status === "fulfilled") {
                    setResources(getList(resourceResult.value.data));
                }

                if (subjectResult.status === "fulfilled") {
                    setSubjects(getList(subjectResult.value.data));
                }
            } catch (err) {
                setError("Unable to load profile information.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const isTeacher = profile?.is_teacher || profile?.is_staff;
    const isAdmin = profile?.is_admin;
    const role = isAdmin ? "Administrator" : isTeacher ? "Teacher" : "Student";

    const fullName =
        [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
        profile?.username ||
        "User";

    const initials = fullName.charAt(0).toUpperCase();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setProfile((previous) => ({ ...previous, [name]: value }));
    };

    const handlePictureChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("Please select a JPG or PNG image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size cannot exceed 5 MB.");
            return;
        }

        setProfile((previous) => ({
            ...previous,
            pictureFile: file,
            picturePreview: URL.createObjectURL(file),
        }));
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        try {
            const formData = new FormData();

            formData.append("first_name", profile.first_name || "");
            formData.append("last_name", profile.last_name || "");
            formData.append("email", profile.email || "");
            formData.append("department", profile.department || "");
            formData.append("academic_year", profile.academic_year || "");
            formData.append("bio", profile.bio || "");

            if (profile.pictureFile) {
                formData.append("profile_picture", profile.pictureFile);
            }

            const response = await api.patch(
                "/accounts/profile/",
                formData
            );
            console.log("UPDATED PROFILE:", response.data);

            setProfile(response.data);
            setEditing(false);
            setMessage("Profile updated successfully.");
        } catch (err) {
            const data = err.response?.data;
            const errorText = data
                ? Object.entries(data)
                    .map(([key, value]) => `${key}: ${[].concat(value).join(" ")}`)
                    .join(" ")
                : "Unable to update profile. Please try again.";

            setError(errorText);
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = (event) => {
        setPasswords((previous) => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setChangingPassword(true);
        setPasswordMessage("");
        setPasswordError("");

        try {
            const response = await api.post(
                "/accounts/change-password/",
                passwords
            );

            setPasswordMessage(
                response.data.message || "Password changed successfully."
            );

            setPasswords({
                old_password: "",
                new_password: "",
                confirm_password: "",
            });

            setTimeout(() => {
                localStorage.removeItem("accessToken");
                window.location.href = "/login";
            }, 2000);
        } catch (err) {
            const data = err.response?.data;
            const errorText = data
                ? Object.values(data).flat().join(" ")
                : "Unable to change password. Please try again.";

            setPasswordError(errorText);
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <MainLayout>
                <p className="profile-loading">Loading profile...</p>
            </MainLayout>
        );
    }

    if (!profile) {
        return (
            <MainLayout>
                <p className="error-message">{error}</p>
            </MainLayout>
        );
    }

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const MEDIA_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

    const picture = profile.picturePreview
        ? profile.picturePreview
        : profile.profile_picture
            ? profile.profile_picture.startsWith("http")
                ? profile.profile_picture
                : `${MEDIA_BASE_URL}${profile.profile_picture}`
            : null;

    console.log("FINAL IMAGE URL:", picture);

    return (
        <MainLayout>
            <div className="page-heading profile-page-heading">
                <div>
                    <h1>My Profile<span>.</span></h1>
                    <p>Manage your personal and academic information.</p>
                </div>

                <button
                    className="profile-edit-button"
                    onClick={() => {
                        setEditing((previous) => !previous);
                        setMessage("");
                        setError("");
                    }}
                    type="button"
                >
                    {editing ? <X size={16} /> : <User size={16} />}
                    {editing ? "Cancel" : "Edit Profile"}
                </button>
            </div>

            <div className="profile-page">
                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSubmit}>
                    {/* Profile header */}
                    <section className="profile-header-card">
                        <div className="profile-avatar-wrap">
                            <div className="profile-header-avatar">
                                {picture ? (
                                    <img
                                        src={picture}
                                        alt={fullName}
                                        onError={(event) => {
                                            console.error("Profile image failed to load:", event.target.src);
                                        }}
                                    />
                                ) : (
                                    initials
                                )}
                            </div>

                            {editing && (
                                <label
                                    className="profile-picture-button"
                                    htmlFor="profile_picture"
                                    title="Upload profile picture"
                                >
                                    <Camera size={15} />
                                </label>
                            )}
                        </div>

                        <input
                            id="profile_picture"
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={handlePictureChange}
                            hidden
                        />

                        <div className="profile-header-info">
                            <h2>{fullName}</h2>
                            <p><Mail size={15} /> {profile.email}</p>
                            <span className="profile-role">{role}</span>
                        </div>
                    </section>

                    {/* Personal information */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <User size={19} />
                            <div>
                                <h3>Personal Information</h3>
                                <p>Your basic account details</p>
                            </div>
                        </div>

                        <div className="profile-details-grid">
                            <div className="profile-field">
                                <label>First Name</label>
                                {editing ? (
                                    <input
                                        name="first_name"
                                        value={profile.first_name || ""}
                                        onChange={handleChange}
                                        placeholder="First name"
                                    />
                                ) : (
                                    <strong>{profile.first_name || "Not added"}</strong>
                                )}
                            </div>

                            <div className="profile-field">
                                <label>Last Name</label>
                                {editing ? (
                                    <input
                                        name="last_name"
                                        value={profile.last_name || ""}
                                        onChange={handleChange}
                                        placeholder="Last name"
                                    />
                                ) : (
                                    <strong>{profile.last_name || "Not added"}</strong>
                                )}
                            </div>

                            <div className="profile-field">
                                <label>Email Address</label>
                                {editing ? (
                                    <input
                                        type="email"
                                        name="email"
                                        value={profile.email || ""}
                                        onChange={handleChange}
                                        placeholder="Email address"
                                        required
                                    />
                                ) : (
                                    <strong>{profile.email || "Not added"}</strong>
                                )}
                            </div>

                            <div className="profile-field">
                                <label>Username</label>
                                <strong>{profile.username}</strong>
                            </div>
                        </div>
                    </section>

                    {/* Academic / Professional information */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            {isTeacher ? <Briefcase size={19} /> : <GraduationCap size={19} />}
                            <div>
                                <h3>
                                    {isTeacher ? "Professional Information" : "Academic Information"}
                                </h3>
                                <p>
                                    {isTeacher
                                        ? "Your department and professional details"
                                        : "Your department and academic details"}
                                </p>
                            </div>
                        </div>

                        <div className="profile-details-grid">
                            <div className="profile-field">
                                <label>Department</label>
                                {editing ? (
                                    <input
                                        name="department"
                                        value={profile.department || ""}
                                        onChange={handleChange}
                                        placeholder="Enter department"
                                    />
                                ) : (
                                    <strong>{profile.department || "Not added yet"}</strong>
                                )}
                            </div>

                            {!isTeacher && (
                                <div className="profile-field">
                                    <label>Academic Year</label>
                                    {editing ? (
                                        <input
                                            name="academic_year"
                                            value={profile.academic_year || ""}
                                            onChange={handleChange}
                                            placeholder="Enter academic year"
                                        />
                                    ) : (
                                        <strong>{profile.academic_year || "Not added yet"}</strong>
                                    )}
                                </div>
                            )}

                            <div className="profile-field profile-bio-field">
                                <label>About Me</label>
                                {editing ? (
                                    <textarea
                                        name="bio"
                                        value={profile.bio || ""}
                                        onChange={handleChange}
                                        placeholder="Write a short introduction..."
                                        rows="2"
                                    />
                                ) : (
                                    <strong>{profile.bio || "No introduction added."}</strong>
                                )}
                            </div>
                        </div>
                    </section>

                    {editing && (
                        <div className="profile-save-row">
                            <button
                                className="profile-save-button"
                                type="submit"
                                disabled={saving}
                            >
                                <Save size={16} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    )}
                </form>

                {/* Learning / teaching overview */}
                <section className="profile-section">
                    <div className="profile-section-heading">
                        <BookOpen size={19} />
                        <div>
                            <h3>{isTeacher ? "Teaching Overview" : "Learning Overview"}</h3>
                            <p>
                                {isTeacher
                                    ? "Resources and subjects available in the portal"
                                    : "Your learning resources and subjects in the portal"}
                            </p>
                        </div>
                    </div>

                    <div className="profile-overview-grid">
                        <div className="profile-overview-card">
                            <div className="profile-overview-icon">
                                <BookOpen size={20} />
                            </div>
                            <div>
                                <strong>{subjects.length}</strong>
                                <span>Subjects in Portal</span>
                            </div>
                        </div>

                        <div className="profile-overview-card">
                            <div className="profile-overview-icon">
                                <FileText size={20} />
                            </div>
                            <div>
                                <strong>{resources.length}</strong>
                                <span>Learning Resources</span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-recent-resources">
                        <h4>Recent Learning Resources</h4>

                        {resources.length ? (
                            resources.slice(0, 3).map((resource) => (
                                <div className="profile-resource-item" key={resource.id}>
                                    <FileText size={17} />
                                    <span>{resource.title}</span>
                                </div>
                            ))
                        ) : (
                            <p className="profile-muted">No resources available yet.</p>
                        )}
                    </div>
                </section>

                
                {/* Change Password */}
                <section className="profile-section password-section">
                    <div className="profile-section-heading">
                        <Lock size={19} />
                        <div>
                            <h3>Change Password</h3>
                            <p>Update your account password</p>
                        </div>
                    </div>

                    <form
                        className="profile-password-form"
                        onSubmit={handlePasswordSubmit}
                    >
                        <div className="profile-field">
                            <label>Current Password</label>
                            <input
                                type="password"
                                name="old_password"
                                value={passwords.old_password}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>New Password</label>
                            <input
                                type="password"
                                name="new_password"
                                value={passwords.new_password}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirm_password"
                                value={passwords.confirm_password}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        {passwordMessage && (
                            <p className="success-message">{passwordMessage}</p>
                        )}

                        {passwordError && (
                            <p className="error-message">{passwordError}</p>
                        )}

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={changingPassword}
                        >
                            {changingPassword ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </section>

            </div>
        </MainLayout>
    );
}

export default Profile;