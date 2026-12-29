import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    GraduationCap,
    LockKeyhole,
    User,
    Eye,
    EyeOff,
    BookOpen,
    Library,
    ArrowRight,
    Sparkles,
} from "lucide-react";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    
    useEffect(() => {
        console.log("CURRENT ERROR STATE:", error);
    }, [error]);

    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!username.trim() || !password) {
            setError("Please enter your username and password.");
            return;
        }

        try {
            await login(username.trim(), password);
            navigate("/dashboard");
        } catch (err) {
            console.error("LOGIN ERROR:", err.response?.data || err);

            const status = err.response?.status;
            const responseData = err.response?.data;

            if (status === 400 || status === 401) {
                setError(
                    responseData?.non_field_errors?.[0] ||
                    responseData?.detail ||
                    "Incorrect username or password. Please try again."
                );
            } else if (!err.response) {
                setError("Unable to connect to the server. Please try again.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-shell">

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
                            Learn better.
                            <br />
                            <span>Grow further.</span>
                        </h1>

                        <p>
                            Your academic journey, learning resources and
                            progress — all in one place.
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
                        A smarter way to manage your academic journey.
                    </div>
                </section>

                <section className="auth-form-section">
                    <div className="auth-form-container">
                        <div className="auth-mobile-brand">
                            <GraduationCap size={30} />
                            <span>Smart Student Portal</span>
                        </div>

                        <div className="auth-form-heading">
                            <span className="auth-form-label">WELCOME BACK</span>
                            <h2>Sign in to your account</h2>
                            <p>Enter your credentials to continue learning.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="auth-field">
                                <label htmlFor="username">Username</label>
                                <div className="auth-input-wrap">
                                    <User size={19} />
                                    <input
                                        id="username"
                                        type="text"
                                        placeholder="Enter your username"
                                        value={username}
                                        onChange={(e) => {
                                            setUsername(e.target.value);
                                            setError("");
                                        }}
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-field">
                                <label htmlFor="password">Password</label>
                                <div className="auth-input-wrap">
                                    <LockKeyhole size={19} />
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setError("");
                                        }}
                                        autoComplete="current-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="auth-error" role="alert">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading ? "Signing in..." : "Sign In"}
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <div className="auth-register">
                            <span>New to the portal?</span>
                            <Link to="/register">Create an account</Link>
                        </div>

                        <div className="auth-form-footer">
                            <span>© 2026 Smart Student Learning Portal</span>
                            <span>Designed for learning.</span>
                        </div>
                    </div>
                </section>

            </div>
        </div>
    );
}

export default Login;