import { useEffect, useState } from "react";
import "../styles/Dashboard.css";

const DASHBOARD_API = "https://stride-backend-isav.onrender.com/api/dashboard";

function Dashboard({ user, onNavigate }) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setError("Please log in to view your dashboard.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const response = await fetch(DASHBOARD_API, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load dashboard data.");
                }

                setDashboard(data.dashboard || null);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [reloadCount]);

    const formatDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";
        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getMoodEmoji = (mood) => {
        const moodMap = {
            Happy: "😊",
            Motivated: "🔥",
            Neutral: "😐",
            Stressed: "😣",
            Sad: "😔"
        };
        return moodMap[mood] || "😐";
    };

    if (loading) {
        return (
            <div className="loading-state">
                <p>Loading your growth dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard">
                <div className="status-banner error">
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setReloadCount(reloadCount + 1)}
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const goals = dashboard?.goals || { total: 0, completed: 0, progress: 0 };
    const todayTasks = dashboard?.todayTasks || {
        total: 0,
        completed: 0,
        pending: 0,
        progress: 0,
        tasks: []
    };
    const overallTasks = dashboard?.overallTasks || {
        total: 0,
        completed: 0,
        progress: 0
    };
    const challenges = dashboard?.challenges || {
        active: 0,
        completed: 0,
        activeChallenges: [],
        completedChallenges: []
    };
    const recentJournals = dashboard?.recentJournals || [];

    const todayText = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <div className="dashboard">
            <div className="dashboard-heading">
                <div>
                    <h1>Welcome back, {user?.name || "Student"}</h1>
                    <p>{todayText} — Stay consistent and track every step forward.</p>
                </div>

                <div className="dashboard-quick-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => onNavigate("My Goals")}
                    >
                        + New Goal
                    </button>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => onNavigate("Daily Tasks")}
                    >
                        + Add Task
                    </button>
                </div>
            </div>

            <div className="welcome-card">
                <div className="welcome-card-content">
                    <span className="welcome-tag">DAILY FOCUS</span>
                    <h2>Small daily wins compound into major growth.</h2>
                    <p>
                        You have completed {todayTasks.completed} of {todayTasks.total} tasks
                        today and {completedText(goals.completed, goals.total)}.
                    </p>
                </div>

                <div className="welcome-card-actions">
                    <button
                        type="button"
                        className="welcome-action-btn"
                        onClick={() => onNavigate("Daily Journal")}
                    >
                        Write Today's Journal
                    </button>
                </div>
            </div>

            <div className="overview-grid">
                <div className="overview-card">
                    <div className="overview-card-top">
                        <span className="overview-icon">◎</span>
                        <span className="overview-badge">{goals.progress}%</span>
                    </div>
                    <p className="overview-label">Total Goals</p>
                    <h2>{goals.total}</h2>
                    <small>{goals.completed} completed</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span className="overview-icon">✓</span>
                        <span className="overview-badge">{todayTasks.progress}%</span>
                    </div>
                    <p className="overview-label">Today's Tasks</p>
                    <h2>{todayTasks.total}</h2>
                    <small>
                        {todayTasks.completed} completed · {todayTasks.pending} pending
                    </small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span className="overview-icon">☑</span>
                        <span className="overview-badge">{overallTasks.progress}%</span>
                    </div>
                    <p className="overview-label">Completed Tasks</p>
                    <h2>{overallTasks.completed}</h2>
                    <small>Out of {overallTasks.total} total tasks</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span className="overview-icon">⚡</span>
                        <span className="overview-badge">{challenges.completed} done</span>
                    </div>
                    <p className="overview-label">Active Challenges</p>
                    <h2>{challenges.active}</h2>
                    <small>{challenges.completed} challenges completed</small>
                </div>
            </div>

            <div className="card progress-overview-card">
                <div className="panel-header">
                    <div>
                        <h3>Progress Statistics</h3>
                        <p>Live completion rates across your goals and tasks</p>
                    </div>
                </div>

                <div className="progress-bars-grid">
                    <div className="progress-metric">
                        <div className="progress-metric-head">
                            <span>Goal Completion</span>
                            <strong>{goals.progress}%</strong>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${goals.progress}%` }}
                            />
                        </div>
                        <small>{goals.completed} of {goals.total} goals achieved</small>
                    </div>

                    <div className="progress-metric">
                        <div className="progress-metric-head">
                            <span>Today's Tasks</span>
                            <strong>{todayTasks.progress}%</strong>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${todayTasks.progress}%` }}
                            />
                        </div>
                        <small>{todayTasks.completed} of {todayTasks.total} finished today</small>
                    </div>

                    <div className="progress-metric">
                        <div className="progress-metric-head">
                            <span>Overall Task Rate</span>
                            <strong>{overallTasks.progress}%</strong>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${overallTasks.progress}%` }}
                            />
                        </div>
                        <small>{overallTasks.completed} of {overallTasks.total} tasks completed</small>
                    </div>
                </div>
            </div>

            <div className="dashboard-bottom">
                <div className="card dashboard-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Today's Tasks</h3>
                            <p>Tasks scheduled for today</p>
                        </div>
                        <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => onNavigate("Daily Tasks")}
                        >
                            View all
                        </button>
                    </div>

                    {todayTasks.tasks.length === 0 ? (
                        <div className="panel-empty">
                            <p>No tasks scheduled for today yet.</p>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => onNavigate("Daily Tasks")}
                            >
                                Plan Today's Tasks
                            </button>
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {todayTasks.tasks.map((task) => (
                                <div className="dashboard-list-item" key={task._id}>
                                    <div className="item-main">
                                        <h4>{task.title}</h4>
                                        <span>Goal: {task.goal?.title || "General"}</span>
                                    </div>
                                    <span
                                        className={`status-pill ${
                                            task.status === "Completed"
                                                ? "completed"
                                                : "pending"
                                        }`}
                                    >
                                        {task.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="card dashboard-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Recent Journal Activity</h3>
                            <p>Your latest learnings & daily reflections</p>
                        </div>
                        <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => onNavigate("Daily Journal")}
                        >
                            Open journal
                        </button>
                    </div>

                    {recentJournals.length === 0 ? (
                        <div className="panel-empty">
                            <p>No journal entries recorded yet.</p>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => onNavigate("Daily Journal")}
                            >
                                Write First Entry
                            </button>
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {recentJournals.map((entry) => (
                                <div className="dashboard-list-item journal-item" key={entry._id}>
                                    <div className="item-main">
                                        <div className="journal-item-head">
                                            <span className="journal-date">
                                                {formatDate(entry.logDate)}
                                            </span>
                                            <span className="mood-pill">
                                                {getMoodEmoji(entry.mood)} {entry.mood || "Neutral"}
                                            </span>
                                        </div>
                                        <p className="journal-snippet">
                                            {entry.learning ||
                                                entry.reflection ||
                                                entry.problemsFaced ||
                                                "Daily entry recorded."}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {challenges.activeChallenges.length > 0 && (
                <div className="card dashboard-panel active-challenges-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Active Challenges</h3>
                            <p>Keep up your daily challenge streaks</p>
                        </div>
                        <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => onNavigate("Challenges")}
                        >
                            Manage challenges
                        </button>
                    </div>

                    <div className="active-challenges-grid">
                        {challenges.activeChallenges.map((item) => (
                            <div className="mini-challenge-card" key={item._id}>
                                <div className="mini-challenge-top">
                                    <h4>{item.challenge?.title || "Challenge"}</h4>
                                    <span>{item.progress || 0}%</span>
                                </div>
                                <div className="progress-track">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${Math.min(item.progress || 0, 100)}%` }}
                                    />
                                </div>
                                <small>
                                    {item.completedDays || 0} / {item.challenge?.duration || 0} days completed
                                </small>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function completedText(completed, total) {
    return `${completed} of ${total} goals`;
}

export default Dashboard;
