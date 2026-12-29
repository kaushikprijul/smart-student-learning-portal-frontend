import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    GraduationCap,
    User,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    BookOpen,
    Library,
    ArrowRight,
    Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
        department: "",
        academic_year: "",
        password: "",
        password2: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const getBackendError = (data) => {
        if (!data) return "Registration failed. Please try again.";

        if (typeof data === "string") return data;

        if (Array.isArray(data)) {
            return data.map(getBackendError).join(" ");
        }

        if (typeof data === "object") {
            return Object.values(data)
                .map(getBackendError)
                .filter(Boolean)
                .join(" ");
        }

        return String(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.first_name.trim() ||
            !formData.last_name.trim() ||
            !formData.username.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.password2
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (formData.password !== formData.password2) {
            setError("Passwords do not match. Please check again.");
            return;
        }

        setSubmitting(true);

        try {
            await register({
                ...formData,
                first_name: formData.first_name.trim(),
                last_name: formData.last_name.trim(),
                username: formData.username.trim(),
                email: formData.email.trim(),
                department: formData.department.trim(),
                academic_year: formData.academic_year.trim(),
            });

            setSuccess("Your student account has been created successfully.");

            setFormData({
                first_name: "",
                last_name: "",
                username: "",
                email: "",
                department: "",
                academic_year: "",
                password: "",
                password2: "",
            });
        } catch (err) {
            if (err.response?.data) {
                setError(getBackendError(err.response.data));
            } else if (!err.response) {
                setError("Unable to connect to the server. Please try again.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-shell auth-register-shell">

                {/* Left showcase panel - same design as Login */}
                <section className="auth-showcase">
                    <div className="auth-brand">
                        <div className="auth-brand-icon">
                            <GraduationCap size={25} />
                        </div>
                        <span>Smart Student Portal</span>
                    </div>

                    <div className="auth-showcase-content">
                        <span className="auth-eyebrow">
                            <Sparkles size={14} />
                            YOUR LEARNING SPACE
                        </span>

                        <h1>
                            Create your account.
                            <br />
                            <span>Unlock your potential.</span>
                        </h1>

                        <p>
                            Join your academic community, access learning resources and keep everything you need for your studies in one place.
                        </p>

                        <div className="auth-visual">
                            <div className="auth-visual-circle" />

                            <div className="auth-floating-card auth-card-one">
                                <div className="auth-floating-icon">
                                    <BookOpen size={20} />
                                </div>
                                <div>
                                    <strong>Learning Resources</strong>
                                    <span>Everything you need to learn</span>
                                </div>
                            </div>

                            <div className="auth-illustration">
                                <div className="auth-book book-one" />
                                <div className="auth-book book-two" />
                                <div className="auth-book book-three" />
                                <div className="auth-cap">
                                    <GraduationCap size={76} strokeWidth={1.4} />
                                </div>
                            </div>

                            <div className="auth-floating-card auth-card-two">
                                <div className="auth-floating-icon">
                                    <Library size={20} />
                                </div>
                                <div>
                                    <strong>Academic Hub</strong>
                                    <span>Stay organised and focused</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="auth-showcase-footer">
                        A smarter way to learn and grow.
                    </div>
                </section>

                {/* Right registration form */}
                <section className="auth-form-section register-form-section">
                    <div className="register-form-container">

                        <div className="register-form-heading">
                            <span className="register-small-label">
                                GET STARTED
                            </span>

                            <h2>Create your account</h2>

                            <p>
                                Enter your details to register as a student.
                            </p>
                        </div>

                        {error && (
                            <div className="register-message register-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="register-message register-success">
                                {success}
                                <div>
                                    <Link to="/login">
                                        Continue to login <ArrowRight size={15} />
                                    </Link>
                                </div>
                            </div>
                        )}

                        {!success && (
                            <form onSubmit={handleSubmit}>
                                <div className="register-field-row">
                                    <div className="register-field">
                                        <label htmlFor="first_name">
                                            First name *
                                        </label>
                                        <input
                                            id="first_name"
                                            name="first_name"
                                            type="text"
                                            placeholder="Enter first name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="register-field">
                                        <label htmlFor="last_name">
                                            Last name *
                                        </label>
                                        <input
                                            id="last_name"
                                            name="last_name"
                                            type="text"
                                            placeholder="Enter last name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="username">Username *</label>
                                    <div className="register-input-wrapper">
                                        <User size={18} />
                                        <input
                                            id="username"
                                            name="username"
                                            type="text"
                                            placeholder="Choose a username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="email">Email address *</label>
                                    <div className="register-input-wrapper">
                                        <Mail size={18} />
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="register-field-row">
                                    <div className="register-field">
                                        <label htmlFor="department">
                                            Department
                                        </label>
                                        <input
                                            id="department"
                                            name="department"
                                            type="text"
                                            placeholder="e.g. CSE"
                                            value={formData.department}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="register-field">
                                        <label htmlFor="academic_year">
                                            Academic year
                                        </label>
                                        <input
                                            id="academic_year"
                                            name="academic_year"
                                            type="text"
                                            placeholder="e.g. 2026"
                                            value={formData.academic_year}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="password">Password *</label>
                                    <div className="register-input-wrapper">
                                        <LockKeyhole size={18} />
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Create a password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="register-eye-button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="password2">
                                        Confirm password *
                                    </label>
                                    <div className="register-input-wrapper">
                                        <LockKeyhole size={18} />
                                        <input
                                            id="password2"
                                            name="password2"
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            placeholder="Re-enter your password"
                                            value={formData.password2}
                                            onChange={handleChange}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="register-eye-button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Hide confirm password"
                                                    : "Show confirm password"
                                            }
                                        >
                                            {showConfirmPassword
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />}
                                        </button>
                                    </div>

                                    {formData.password2 && (
                                        <span
                                            className={
                                                formData.password === formData.password2
                                                    ? "register-match"
                                                    : "register-mismatch"
                                            }
                                        >
                                            {formData.password === formData.password2
                                                ? "Passwords match"
                                                : "Passwords do not match"}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="register-submit-button"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Creating account..."
                                        : "Create account"}
                                    {!submitting && <ArrowRight size={18} />}
                                </button>
                            </form>
                        )}

                        <div className="register-login-link">
                            Already have an account?{" "}
                            <Link to="/login">Sign in</Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Register;