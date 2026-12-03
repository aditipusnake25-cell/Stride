import { useState } from "react";
import AuthVisual from "../../components/common/AuthVisual";
import ThemeToggle from "../../components/common/ThemeToggle";
import "../../styles/Auth.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/auth";

function Register({ onNavigate, theme, onToggleTheme }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const trimmedName = formData.name.trim();
        const trimmedEmail = formData.email.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmedName || !trimmedEmail || !formData.password.trim()) {
            setError("Please fill in all fields.");
            return;
        }

        if (!emailPattern.test(trimmedEmail)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            setSuccess("Account created successfully! Redirecting to login...");

            setFormData({
                name: "",
                email: "",
                password: ""
            });

            setTimeout(() => {
                onNavigate("Login");
            }, 1200);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <AuthVisual />

            <section className="auth-form-side">
                <div className="auth-theme-control">
                    <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                </div>
                <div className="auth-card auth-card-register">
                    <button
                        type="button"
                        className="auth-home-link"
                        onClick={() => onNavigate("Home")}
                    >
                        <span aria-hidden="true">←</span> Back to home
                    </button>
                    <div className="auth-brand">
                        <div className="auth-logo">S</div>
                        <div>
                            <h1>STRIDE</h1>
                            <p>Small Steps. Big Progress.</p>
                        </div>
                    </div>

                    <div className="auth-heading">
                        <h2>Start Your Journey!</h2>
                        <p>Create your account and take the first step towards a better you.</p>
                    </div>

                    {error && <div className="auth-error">{error}</div>}
                    {success && <div className="auth-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-form-group">
                            <label htmlFor="register-name">Full Name</label>
                            <input
                                id="register-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                autoComplete="name"
                            />
                        </div>

                        <div className="auth-form-group">
                            <label htmlFor="register-email">Email Address</label>
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="student@example.com"
                                autoComplete="email"
                            />
                        </div>

                        <div className="auth-form-group">
                            <label htmlFor="register-password">Password</label>
                            <div className="password-input-wrap">
                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="At least 6 characters"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    className="toggle-password-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-button"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <span aria-hidden="true">→</span>}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <button type="button" onClick={() => onNavigate("Login")}>
                            Log in
                        </button>
                    </p>
                </div>
            </section>
        </div>
    );
}

export default Register;
