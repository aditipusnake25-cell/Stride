import { useEffect, useState } from "react";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/Dashboard";
import Goals from "./pages/Goals";
import DailyTasks from "./pages/DailyTasks";
import Challenges from "./pages/Challenges";
import History from "./pages/History";
import Learnings from "./pages/Learnings";
import Reflection from "./pages/Reflection";
import Profile from "./pages/Profile";

import "./styles/global.css";
import "./App.css";

const PROFILE_API = "https://stride-backend-isav.onrender.com/api/auth/profile";

function App() {
    const [theme, setTheme] = useState(() =>
        document.documentElement.dataset.theme === "dark" ? "dark" : "light"
    );
    const [isAuthenticated, setIsAuthenticated] = useState(
        Boolean(localStorage.getItem("stride-token"))
    );

    const [authPage, setAuthPage] = useState("Home");
    const [activePage, setActivePage] = useState("Dashboard");
    const [user, setUser] = useState(null);

    useEffect(() => {
        let frameId = 0;
        const handlePointerMove = (event) => {
            if (event.pointerType !== "mouse") {
                return;
            }

            cancelAnimationFrame(frameId);
            frameId = requestAnimationFrame(() => {
                const root = document.documentElement;
                root.style.setProperty("--pointer-x", `${event.clientX}px`);
                root.style.setProperty("--pointer-y", `${event.clientY}px`);
            });
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            cancelAnimationFrame(frameId);
        };
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem("stride-theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
    };

    const handleLogout = () => {
        localStorage.removeItem("stride-token");
        setIsAuthenticated(false);
        setUser(null);
        setAuthPage("Home");
        setActivePage("Dashboard");
    };

    const handleLogin = (loggedInUser) => {
        if (loggedInUser) {
            setUser(loggedInUser);
        }
        setIsAuthenticated(true);
        setActivePage("Dashboard");
    };

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        const loadCurrentUser = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                return;
            }

            try {
                const response = await fetch(PROFILE_API, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem("stride-token");
                    setIsAuthenticated(false);
                    setUser(null);
                    setAuthPage("Home");
                    return;
                }

                const data = await response.json();
                if (response.ok && data.user) {
                    setUser(data.user);
                }
            } catch (error) {
                console.error("Unable to fetch user profile:", error);
            }
        };

        loadCurrentUser();
    }, [isAuthenticated]);

    const renderPage = () => {
        switch (activePage) {
            case "Dashboard":
                return (
                    <Dashboard
                        user={user}
                        onNavigate={setActivePage}
                    />
                );

            case "My Goals":
                return <Goals onNavigate={setActivePage} />;

            case "Daily Tasks":
                return <DailyTasks onNavigate={setActivePage} />;

            case "Challenges":
                return <Challenges />;

            case "Learnings":
                return <Learnings />;

            case "Daily Journal":
                return <Reflection />;

            case "History":
                return <History />;

            case "Profile":
                return (
                    <Profile
                        onProfileUpdate={setUser}
                        onLogout={handleLogout}
                    />
                );

            default:
                return (
                    <Dashboard
                        user={user}
                        onNavigate={setActivePage}
                    />
                );
        }
    };

    if (!isAuthenticated) {
        if (authPage === "Register") {
            return (
                <Register
                    onNavigate={setAuthPage}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                />
            );
        }

        if (authPage === "Login") {
            return (
                <Login
                    onLogin={handleLogin}
                    onNavigate={setAuthPage}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                />
            );
        }

        return (
            <Home
                onNavigate={setAuthPage}
                theme={theme}
                onToggleTheme={toggleTheme}
            />
        );
    }

    return (
        <MainLayout
            activePage={activePage}
            onNavigate={setActivePage}
            onLogout={handleLogout}
            user={user}
            theme={theme}
            onToggleTheme={toggleTheme}
        >
            {renderPage()}
        </MainLayout>
    );
}

export default App;
