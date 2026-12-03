import { useEffect, useState } from "react";
import "../styles/History.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/history";

function History() {
    const [history, setHistory] = useState([]);
    const [overview, setOverview] = useState({});
    const [weeklyProgress, setWeeklyProgress] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activityFilter, setActivityFilter] = useState("All");

    const [filters, setFilters] = useState({
        startDate: "",
        endDate: ""
    });

    useEffect(() => {
        const fetchHistory = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setError("Please log in to view your history.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const query = new URLSearchParams();
                if (filters.startDate) {
                    query.append("startDate", filters.startDate);
                }
                if (filters.endDate) {
                    query.append("endDate", filters.endDate);
                }

                const historyUrl = query.toString()
                    ? `${API_URL}?${query.toString()}`
                    : API_URL;

                const [historyResponse, overviewResponse, weeklyResponse] =
                    await Promise.all([
                        fetch(historyUrl, { headers }),
                        fetch(`${API_URL}/overview`, { headers }),
                        fetch(`${API_URL}/weekly`, { headers })
                    ]);

                const historyData = await historyResponse.json();
                const overviewData = await overviewResponse.json();
                const weeklyData = await weeklyResponse.json();

                if (!historyResponse.ok) {
                    throw new Error(
                        historyData.message || "Unable to load history."
                    );
                }

                if (!overviewResponse.ok) {
                    throw new Error(
                        overviewData.message || "Unable to load overview."
                    );
                }

                if (!weeklyResponse.ok) {
                    throw new Error(
                        weeklyData.message || "Unable to load weekly progress."
                    );
                }

                setHistory(
                    Array.isArray(historyData.history) ? historyData.history : []
                );
                setOverview(overviewData.overview || {});
                setWeeklyProgress(
                    Array.isArray(weeklyData.weeklyProgress)
                        ? weeklyData.weeklyProgress
                        : []
                );
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [filters.startDate, filters.endDate]);

    const handleFilterChange = (event) => {
        setFilters({
            ...filters,
            [event.target.name]: event.target.value
        });
    };

    const clearFilters = () => {
        setFilters({
            startDate: "",
            endDate: ""
        });
        setActivityFilter("All");
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";
        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getPercentage = (value) => {
        const num = Number(value);
        return Number.isFinite(num) ? Math.min(Math.max(num, 0), 100) : 0;
    };

    const filteredHistory = history.filter((item) => {
        if (activityFilter === "Completed Tasks") {
            return item.type === "Task" && item.status === "Completed";
        }
        if (activityFilter === "Pending Tasks") {
            return item.type === "Task" && item.status === "Pending";
        }
        if (activityFilter === "Journals") {
            return item.type === "Journal";
        }
        return true;
    });

    const totalGoals = overview.totalGoals || 0;
    const completedGoals = overview.completedGoals || 0;
    const totalTasks = overview.totalTasks || 0;
    const completedTasks = overview.completedTasks || 0;

    const goalRate = getPercentage(overview.goalCompletionRate);
    const taskRate = getPercentage(overview.taskCompletionRate);

    return (
        <div className="history-page">
            <div className="page-header">
                <div>
                    <h1>History & Progress</h1>
                    <p>Review your weekly consistency, completed tasks, and journal log.</p>
                </div>
            </div>

            {error && (
                <div className="status-banner error">
                    <span>{error}</span>
                </div>
            )}

            <section className="history-overview">
                <div className="history-stat-card">
                    <span>Total Goals</span>
                    <strong>{totalGoals}</strong>
                    <small>{completedGoals} completed</small>
                </div>

                <div className="history-stat-card">
                    <span>Total Tasks</span>
                    <strong>{totalTasks}</strong>
                    <small>{completedTasks} completed</small>
                </div>

                <div className="history-stat-card">
                    <span>Challenges</span>
                    <strong>{overview.activeChallenges || 0}</strong>
                    <small>{overview.completedChallenges || 0} completed</small>
                </div>

                <div className="history-stat-card highlight">
                    <span>Journal Entries</span>
                    <strong>{overview.totalJournals || 0}</strong>
                    <small>Recorded daily logs</small>
                </div>
            </section>

            <section className="card history-progress-card">
                <div className="section-head">
                    <h2>Progress Overview</h2>
                    <p>Overall completion percentages across goals and daily tasks</p>
                </div>

                <div className="history-bars-list">
                    <div className="history-bar-item">
                        <div className="history-progress-heading">
                            <span>Goal Completion Rate</span>
                            <strong>{goalRate}%</strong>
                        </div>
                        <div className="history-progress-track">
                            <div
                                className="history-progress-fill"
                                style={{ width: `${goalRate}%` }}
                            />
                        </div>
                    </div>

                    <div className="history-bar-item">
                        <div className="history-progress-heading">
                            <span>Task Completion Rate</span>
                            <strong>{taskRate}%</strong>
                        </div>
                        <div className="history-progress-track">
                            <div
                                className="history-progress-fill"
                                style={{ width: `${taskRate}%` }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="card weekly-progress-section">
                <div className="section-head">
                    <h2>Last 7 Days Task Progress</h2>
                    <p>Daily completion rate over the past week</p>
                </div>

                {weeklyProgress.length === 0 ? (
                    <p className="history-empty-note">
                        No weekly progress available yet.
                    </p>
                ) : (
                    <div className="weekly-progress-grid">
                        {weeklyProgress.map((day, index) => {
                            const rate = getPercentage(day.completionRate);

                            return (
                                <div
                                    className="weekly-day-card"
                                    key={day.date || index}
                                >
                                    <span className="weekly-day-name">{day.day}</span>

                                    <div className="weekly-bar-track">
                                        <div
                                            className="weekly-bar-fill"
                                            style={{ height: `${rate}%` }}
                                        />
                                    </div>

                                    <strong>{rate}%</strong>
                                    <small>
                                        {day.completedTasks || 0}/{day.totalTasks || 0} tasks
                                    </small>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="history-records-section">
                <div className="history-records-header">
                    <div className="section-head">
                        <h2>Activity History</h2>
                        <p>Filter your previous tasks and journal entries by date or type.</p>
                    </div>

                    <div className="history-type-filters">
                        {[
                            "All",
                            "Completed Tasks",
                            "Pending Tasks",
                            "Journals"
                        ].map((tab) => (
                            <button
                                type="button"
                                key={tab}
                                className={`filter-pill ${
                                    activityFilter === tab ? "active" : ""
                                }`}
                                onClick={() => setActivityFilter(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="card history-filters">
                    <div className="date-filter-field">
                        <label htmlFor="history-start">From Date</label>
                        <input
                            id="history-start"
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                            max={filters.endDate || undefined}
                        />
                    </div>

                    <div className="date-filter-field">
                        <label htmlFor="history-end">To Date</label>
                        <input
                            id="history-end"
                            type="date"
                            name="endDate"
                            value={filters.endDate}
                            onChange={handleFilterChange}
                            min={filters.startDate || undefined}
                        />
                    </div>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={clearFilters}
                    >
                        Reset Filters
                    </button>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading your activity history...</p>
                    </div>
                ) : filteredHistory.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">📚</span>
                        <h3>No matching activity found</h3>
                        <p>
                            Try clearing filters or complete tasks and journal entries to build your history.
                        </p>
                    </div>
                ) : (
                    <div className="history-record-list">
                        {filteredHistory.map((item, index) => {
                            const isJournal = item.type === "Journal";

                            return (
                                <div
                                    className="card history-record"
                                    key={`${item.type}-${item.date}-${index}`}
                                >
                                    <div
                                        className={`history-record-icon ${
                                            isJournal ? "journal" : "task"
                                        }`}
                                    >
                                        {isJournal ? "J" : "T"}
                                    </div>

                                    <div className="history-record-content">
                                        <div className="history-record-top">
                                            <h3>
                                                {isJournal
                                                    ? item.learning || "Daily Journal Entry"
                                                    : item.title || "Daily Task"}
                                            </h3>

                                            <div className="history-badges">
                                                {!isJournal && item.status && (
                                                    <span
                                                        className={`history-status-badge ${item.status.toLowerCase()}`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                )}

                                                {isJournal && item.mood && (
                                                    <span className="history-mood-badge">
                                                        {item.mood}
                                                    </span>
                                                )}

                                                <span className="history-type-badge">
                                                    {item.type}
                                                </span>
                                            </div>
                                        </div>

                                        {isJournal ? (
                                            <div className="history-journal-details">
                                                {item.reflection && (
                                                    <p>
                                                        <strong>Reflection:</strong> {item.reflection}
                                                    </p>
                                                )}
                                                {item.problemsFaced && (
                                                    <p>
                                                        <strong>Problems Faced:</strong>{" "}
                                                        {item.problemsFaced}
                                                    </p>
                                                )}
                                                {!item.reflection && !item.problemsFaced && (
                                                    <p>Learning entry recorded.</p>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="history-task-goal">
                                                Goal: {item.goal?.title || "Personal Goal"}
                                            </p>
                                        )}

                                        <small className="history-record-date">
                                            {formatDate(item.date)}
                                        </small>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}

export default History;
