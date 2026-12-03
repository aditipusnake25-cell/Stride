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

const moods = [
    { name: "Happy", emoji: "😊" },
    { name: "Motivated", emoji: "🔥" },
    { name: "Neutral", emoji: "😐" },
    { name: "Stressed", emoji: "😣" },
    { name: "Sad", emoji: "😔" }
];

function Reflection() {
    const [entries, setEntries] = useState([]);
    const [logDate, setLogDate] = useState(getTodayDate());
    const [reflection, setReflection] = useState("");
    const [problemsFaced, setProblemsFaced] = useState("");
    const [mood, setMood] = useState("Neutral");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const fetchJournals = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setStatusMessage({
                    type: "error",
                    text: "Please log in to write your daily journal."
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
                    throw new Error(data.message || "Unable to load your journal.");
                }

                const journals = Array.isArray(data.journals) ? data.journals : [];
                setEntries(journals);

                if (reloadCount === 0) {
                    const todayStr = getTodayDate();
                    const existingEntry = journals.find(
                        (entry) => toDateKey(entry.logDate) === todayStr
                    );

                    if (existingEntry) {
                        setReflection(existingEntry.reflection || "");
                        setProblemsFaced(existingEntry.problemsFaced || "");
                        setMood(existingEntry.mood || "Neutral");
                    }
                }
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchJournals();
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
            setReflection(existing.reflection || "");
            setProblemsFaced(existing.problemsFaced || "");
            setMood(existing.mood || "Neutral");
        } else {
            setReflection("");
            setProblemsFaced("");
            setMood("Neutral");
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatusMessage({ type: "", text: "" });

        if (!reflection.trim() && !problemsFaced.trim()) {
            setStatusMessage({
                type: "error",
                text: "Please write a reflection or describe your daily experience."
            });
            return;
        }

        const token = localStorage.getItem("stride-token");
        if (!token) {
            setStatusMessage({
                type: "error",
                text: "Please log in before saving your journal."
            });
            return;
        }

        try {
            setSubmitting(true);

            const url = activeTargetId ? `${API_URL}/${activeTargetId}` : API_URL;
            const payload = activeTargetId
                ? {
                      reflection: reflection.trim(),
                      problemsFaced: problemsFaced.trim(),
                      mood
                  }
                : {
                      reflection: reflection.trim(),
                      problemsFaced: problemsFaced.trim(),
                      mood,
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
                throw new Error(data.message || "Unable to save your journal.");
            }

            setEditingId(null);
            setStatusMessage({
                type: "success",
                text: activeTargetId
                    ? "Daily journal updated successfully!"
                    : "Daily journal saved successfully!"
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
        setReflection(entry.reflection || "");
        setProblemsFaced(entry.problemsFaced || "");
        setMood(entry.mood || "Neutral");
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

        setReflection(todayEntry?.reflection || "");
        setProblemsFaced(todayEntry?.problemsFaced || "");
        setMood(todayEntry?.mood || "Neutral");
    };

    const deleteEntry = async (id) => {
        if (!window.confirm("Are you sure you want to delete this journal entry?")) {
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
                throw new Error(data.message || "Unable to delete journal entry.");
            }

            if (editingId === id || activeTargetId === id) {
                setEditingId(null);
                setReflection("");
                setProblemsFaced("");
                setMood("Neutral");
            }

            setStatusMessage({
                type: "success",
                text: "Journal entry deleted successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";
        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getMoodEmoji = (moodName) => {
        const found = moods.find((item) => item.name === moodName);
        return found ? found.emoji : "😐";
    };

    return (
        <div className="journal-page">
            <div className="page-header">
                <div>
                    <h1>Daily Journal</h1>
                    <p>Reflect on your mood, experiences, and daily growth.</p>
                </div>

                <span className="journal-today-pill">
                    {formatDate(new Date())}
                </span>
            </div>

            <div className="reflection-intro-card">
                <span className="intro-icon">🌱</span>
                <div>
                    <h3>One thoughtful entry a day</h3>
                    <p>
                        Record how you felt, what went well, and what challenges you faced.
                        Your daily journal shares the same daily record with Learnings so nothing is duplicated.
                    </p>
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
                                ? "Update Journal Entry"
                                : "Write Today's Reflection"}
                        </h2>
                        <p className="form-subtitle">
                            Select your mood and capture your thoughts for the day.
                        </p>
                    </div>

                    <div className="date-picker-group">
                        <label htmlFor="journal-date">Entry Date</label>
                        <input
                            id="journal-date"
                            type="date"
                            value={logDate}
                            onChange={(event) => handleDateChange(event.target.value)}
                            disabled={Boolean(editingId)}
                        />
                    </div>
                </div>

                {activeTargetId && (
                    <div className="daily-rule-note">
                        An entry already exists for {formatDate(logDate)}. Saving updates this day's reflection & mood without overwriting your saved learning.
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="journal-field">
                        <label>How are you feeling?</label>
                        <div className="mood-options">
                            {moods.map((item) => (
                                <button
                                    type="button"
                                    key={item.name}
                                    className={`mood-option ${
                                        mood === item.name ? "selected" : ""
                                    }`}
                                    onClick={() => setMood(item.name)}
                                >
                                    <span className="mood-emoji">{item.emoji}</span>
                                    <span>{item.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="journal-field">
                        <label htmlFor="journal-reflection">
                            Daily Reflection & Experiences
                        </label>
                        <textarea
                            id="journal-reflection"
                            rows="4"
                            value={reflection}
                            onChange={(event) => setReflection(event.target.value)}
                            placeholder="Write about your day, achievements, and key experiences..."
                        />
                    </div>

                    <div className="journal-field">
                        <label htmlFor="journal-problems">
                            Challenges Faced (Optional)
                        </label>
                        <textarea
                            id="journal-problems"
                            rows="3"
                            value={problemsFaced}
                            onChange={(event) => setProblemsFaced(event.target.value)}
                            placeholder="Note any obstacles and how you plan to overcome them..."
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
                                ? "Update Journal Entry"
                                : "Save Journal Entry"}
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
                    <h2>Previous Journal Entries</h2>
                    <p>Review, edit, or remove your past daily reflections.</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading journal entries...</p>
                    </div>
                ) : entries.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">📖</span>
                        <h3>No journal entries yet</h3>
                        <p>Write your first daily reflection above.</p>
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
                                        {getMoodEmoji(entry.mood)} {entry.mood || "Neutral"}
                                    </span>
                                </div>

                                <div className="journal-entry-block">
                                    <h4>Daily Reflection</h4>
                                    <p>
                                        {entry.reflection ||
                                            "No reflection written for this date yet."}
                                    </p>
                                </div>

                                {entry.problemsFaced && (
                                    <div className="journal-entry-block">
                                        <h4>Challenges Faced</h4>
                                        <p>{entry.problemsFaced}</p>
                                    </div>
                                )}

                                {entry.learning && (
                                    <div className="journal-entry-block subtle">
                                        <h4>Saved Learning</h4>
                                        <p>{entry.learning}</p>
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

export default Reflection;
