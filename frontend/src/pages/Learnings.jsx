import { useEffect, useState } from "react";
import "../styles/Journal.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/journals";

function toDateKey(dateValue) {
    if (!dateValue) return "";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "";
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getTodayDate() {
    return toDateKey(new Date());
}

function Learnings() {
    const [entries, setEntries] = useState([]);
    const [logDate, setLogDate] = useState(getTodayDate());
    const [learning, setLearning] = useState("");
    const [problemsFaced, setProblemsFaced] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const fetchEntries = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setStatusMessage({
                    type: "error",
                    text: "Please log in to view your learning journal."
                });
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load learning entries.");
                }

                const journals = Array.isArray(data.journals) ? data.journals : [];
                setEntries(journals);

                if (reloadCount === 0) {
                    const todayStr = getTodayDate();
                    const todayEntry = journals.find(
                        (entry) => toDateKey(entry.logDate) === todayStr
                    );

                    if (todayEntry) {
                        setLearning(todayEntry.learning || "");
                        setProblemsFaced(todayEntry.problemsFaced || "");
                    }
                }
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchEntries();
    }, [reloadCount]);

    const matchingDateEntry = entries.find(
        (entry) => toDateKey(entry.logDate) === logDate
    );

    const activeTargetId = editingId || matchingDateEntry?._id || null;

    const handleDateChange = (newDate) => {
        setLogDate(newDate);
        setEditingId(null);
        setStatusMessage({ type: "", text: "" });

        const existing = entries.find(
            (entry) => toDateKey(entry.logDate) === newDate
        );

        if (existing) {
            setLearning(existing.learning || "");
            setProblemsFaced(existing.problemsFaced || "");
        } else {
            setLearning("");
            setProblemsFaced("");
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatusMessage({ type: "", text: "" });

        if (!learning.trim() && !problemsFaced.trim()) {
            setStatusMessage({
                type: "error",
                text: "Please enter what you learned or a problem you faced."
            });
            return;
        }

        const token = localStorage.getItem("stride-token");
        if (!token) {
            setStatusMessage({
                type: "error",
                text: "Please log in before saving your learning."
            });
            return;
        }

        try {
            setSubmitting(true);

            const url = activeTargetId ? `${API_URL}/${activeTargetId}` : API_URL;
            const payload = activeTargetId
                ? {
                      learning: learning.trim(),
                      problemsFaced: problemsFaced.trim()
                  }
                : {
                      learning: learning.trim(),
                      problemsFaced: problemsFaced.trim(),
                      logDate
                  };

            const response = await fetch(url, {
                method: activeTargetId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save your learning.");
            }

            setEditingId(null);
            setStatusMessage({
                type: "success",
                text: activeTargetId
                    ? "Learning entry updated successfully!"
                    : "Learning entry saved successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (entry) => {
        setEditingId(entry._id);
        setLogDate(toDateKey(entry.logDate) || getTodayDate());
        setLearning(entry.learning || "");
        setProblemsFaced(entry.problemsFaced || "");
        setStatusMessage({ type: "", text: "" });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setEditingId(null);
        const todayStr = getTodayDate();
        setLogDate(todayStr);

        const todayEntry = entries.find(
            (entry) => toDateKey(entry.logDate) === todayStr
        );

        setLearning(todayEntry?.learning || "");
        setProblemsFaced(todayEntry?.problemsFaced || "");
    };

    const deleteEntry = async (id) => {
        if (!window.confirm("Are you sure you want to delete this entry?")) {
            return;
        }

        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete entry.");
            }

            if (editingId === id || activeTargetId === id) {
                setEditingId(null);
                setLearning("");
                setProblemsFaced("");
            }

            setStatusMessage({
                type: "success",
                text: "Learning entry deleted successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="journal-page">
            <div className="page-header">
                <div>
                    <h1>My Learnings</h1>
                    <p>Capture what you learned and the challenges you overcame each day.</p>
                </div>
            </div>

            <div className="journal-summary-grid">
                <div className="journal-summary-card">
                    <span>Total Journal Days</span>
                    <strong>{entries.length}</strong>
                </div>

                <div className="journal-summary-card highlight">
                    <span>Latest Entry</span>
                    <strong>
                        {entries.length > 0 ? formatDate(entries[0].logDate) : "—"}
                    </strong>
                </div>
            </div>

            {statusMessage.text && (
                <div className={`status-banner ${statusMessage.type}`}>
                    <span>{statusMessage.text}</span>
                </div>
            )}

            <div className="card journal-form-card">
                <div className="journal-form-top">
                    <div>
                        <h2>
                            {activeTargetId
                                ? "Update Learning Entry"
                                : "What Did You Learn?"}
                        </h2>
                        <p className="form-subtitle">
                            One daily journal record stores your learnings, problems faced, and reflection.
                        </p>
                    </div>

                    <div className="date-picker-group">
                        <label htmlFor="learning-date">Entry Date</label>
                        <input
                            id="learning-date"
                            type="date"
                            value={logDate}
                            onChange={(event) => handleDateChange(event.target.value)}
                            disabled={Boolean(editingId)}
                        />
                    </div>
                </div>

                {activeTargetId && (
                    <div className="daily-rule-note">
                        An entry already exists for {formatDate(logDate)}. Saving will update this day's learning without overwriting your reflection or mood.
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="journal-field">
                        <label htmlFor="learning-text">What did you learn?</label>
                        <textarea
                            id="learning-text"
                            value={learning}
                            onChange={(event) => setLearning(event.target.value)}
                            placeholder="Today I learned about React state, APIs, or problem-solving..."
                            rows="4"
                        />
                    </div>

                    <div className="journal-field">
                        <label htmlFor="learning-problems">
                            Problems Faced (Optional)
                        </label>
                        <textarea
                            id="learning-problems"
                            value={problemsFaced}
                            onChange={(event) => setProblemsFaced(event.target.value)}
                            placeholder="Describe any blockers or difficulties you encountered..."
                            rows="3"
                        />
                    </div>

                    <div className="journal-form-actions">
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : activeTargetId
                                ? "Update Learning"
                                : "Save Learning"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={cancelEdit}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <section className="journal-history-section">
                <div className="section-head">
                    <h2>Previous Learnings</h2>
                    <p>Revisit the knowledge and problem-solving notes you recorded.</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading learning entries...</p>
                    </div>
                ) : entries.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">🌱</span>
                        <h3>Your learning journey starts here</h3>
                        <p>Save your first daily learning entry above.</p>
                    </div>
                ) : (
                    <div className="journal-entry-list">
                        {entries.map((entry) => (
                            <div className="card journal-entry-card" key={entry._id}>
                                <div className="journal-entry-top">
                                    <span className="journal-date-badge">
                                        {formatDate(entry.logDate)}
                                    </span>

                                    <span className="journal-mood-badge">
                                        {entry.mood || "Neutral"}
                                    </span>
                                </div>

                                <div className="journal-entry-block">
                                    <h4>What I Learned</h4>
                                    <p>
                                        {entry.learning ||
                                            "No learning text added for this date yet."}
                                    </p>
                                </div>

                                {entry.problemsFaced && (
                                    <div className="journal-entry-block">
                                        <h4>Problems Faced</h4>
                                        <p>{entry.problemsFaced}</p>
                                    </div>
                                )}

                                <div className="journal-entry-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => handleEdit(entry)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-danger"
                                        onClick={() => deleteEntry(entry._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Learnings;
