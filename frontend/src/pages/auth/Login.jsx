import { useState } from "react";
import AuthVisual from "../../components/common/AuthVisual";
import ThemeToggle from "../../components/common/ThemeToggle";
import "../../styles/Auth.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/auth";

function Login({ onLogin, onNavigate, theme, onToggleTheme }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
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

        const trimmedEmail = formData.email.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmedEmail || !formData.password.trim()) {
            setError("Please enter your email and password.");
            return;
        }

        if (!emailPattern.test(trimmedEmail)) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: trimmedEmail,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            if (!data.token) {
                throw new Error("Login response did not contain an authentication token.");
            }

            localStorage.setItem("stride-token", data.token);
            onLogin(data.user || null);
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
                <div className="auth-card">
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
                        <h2>Welcome Back!</h2>
                        <p>Your growth journey continues here.</p>
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-form-group">
                            <label htmlFor="login-email">Email Address</label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="student@example.com"
                                autoComplete="email"
                            />
                        </div>

                        <div className="auth-form-group">
                            <label htmlFor="login-password">Password</label>
                            <div className="password-input-wrap">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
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
                            {loading ? "Logging in..." : "Login"}
                            {!loading && <span aria-hidden="true">→</span>}
                        </button>
                    </form>

                    <p className="auth-switch">
                        New to Stride?{" "}
                        <button type="button" onClick={() => onNavigate("Register")}>
                            Create an account
                        </button>
                    </p>
                </div>
            </section>
        </div>
    );
}

export default Login;
