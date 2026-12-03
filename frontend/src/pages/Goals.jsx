import { useEffect, useState } from "react";
import "../styles/Goals.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/goals";

function formatInputDate(dateValue) {
    if (!dateValue) return "";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toISOString().slice(0, 10);
}

function Goals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [editingId, setEditingId] = useState(null);
    const [filterStatus, setFilterStatus] = useState("All");
    const [reloadCount, setReloadCount] = useState(0);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "Personal",
        priority: "Medium",
        targetDate: "",
        status: "Pending"
    });

    useEffect(() => {
        const fetchGoals = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setStatusMessage({
                    type: "error",
                    text: "Please log in to manage your goals."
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
                    throw new Error(data.message || "Unable to fetch goals.");
                }

                setGoals(Array.isArray(data.goals) ? data.goals : []);
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchGoals();
    }, [reloadCount]);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            title: "",
            description: "",
            category: "Personal",
            priority: "Medium",
            targetDate: "",
            status: "Pending"
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatusMessage({ type: "", text: "" });

        const token = localStorage.getItem("stride-token");
        if (!token) {
            setStatusMessage({
                type: "error",
                text: "Please log in before saving a goal."
            });
            return;
        }

        if (!formData.title.trim() || !formData.targetDate) {
            setStatusMessage({
                type: "error",
                text: "Goal title and target date are required."
            });
            return;
        }

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            category: formData.category,
            priority: formData.priority,
            targetDate: formData.targetDate
        };

        if (editingId) {
            payload.status = formData.status;
        }

        try {
            setSubmitting(true);

            const url = editingId ? `${API_URL}/${editingId}` : API_URL;
            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save goal.");
            }

            setStatusMessage({
                type: "success",
                text: editingId
                    ? "Goal updated successfully!"
                    : "Goal created successfully!"
            });
            resetForm();
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (goal) => {
        setEditingId(goal._id);
        setStatusMessage({ type: "", text: "" });
        setFormData({
            title: goal.title || "",
            description: goal.description || "",
            category: goal.category || "Personal",
            priority: goal.priority || "Medium",
            targetDate: formatInputDate(goal.targetDate),
            status: goal.status || "Pending"
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleStatusChange = async (goalId, newStatus) => {
        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${API_URL}/${goalId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update goal status.");
            }

            setStatusMessage({
                type: "success",
                text: `Goal marked as ${newStatus}.`
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const handleDelete = async (goalId) => {
        if (!window.confirm("Are you sure you want to delete this goal?")) {
            return;
        }

        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${API_URL}/${goalId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete goal.");
            }

            if (editingId === goalId) {
                resetForm();
            }

            setStatusMessage({
                type: "success",
                text: "Goal deleted successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const completedCount = goals.filter((goal) => goal.status === "Completed").length;
    const inProgressCount = goals.filter((goal) => goal.status === "In Progress").length;
    const pendingCount = goals.filter((goal) => goal.status === "Pending").length;

    const filteredGoals =
        filterStatus === "All"
            ? goals
            : goals.filter((goal) => goal.status === filterStatus);

    return (
        <div className="goals-page">
            <div className="page-header">
                <div>
                    <h1>My Goals</h1>
                    <p>Set meaningful goals, track priorities, and measure completion.</p>
                </div>

                <div className="goals-count">
                    {completedCount}/{goals.length} Completed
                </div>
            </div>

            <div className="goals-summary-grid">
                <div className="goal-summary-card">
                    <span>Total Goals</span>
                    <strong>{goals.length}</strong>
                </div>
                <div className="goal-summary-card">
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                </div>
                <div className="goal-summary-card">
                    <span>In Progress</span>
                    <strong>{inProgressCount}</strong>
                </div>
                <div className="goal-summary-card highlight">
                    <span>Completed</span>
                    <strong>{completedCount}</strong>
                </div>
            </div>

            {statusMessage.text && (
                <div className={`status-banner ${statusMessage.type}`}>
                    <span>{statusMessage.text}</span>
                </div>
            )}

            <div className="card goal-form-card">
                <h2>{editingId ? "Edit Goal" : "Create a New Goal"}</h2>
                <p className="form-subtitle">
                    {editingId
                        ? "Update your goal details, priority, or status."
                        : "Start with a clear objective, category, priority, and target date."}
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="goal-title">Goal Title</label>
                        <input
                            id="goal-title"
                            type="text"
                            name="title"
                            placeholder="Example: Complete Data Structures & Algorithms"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="goal-description">Description</label>
                        <textarea
                            id="goal-description"
                            name="description"
                            placeholder="Describe what success looks like..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="goal-category">Category</label>
                            <select
                                id="goal-category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                <option value="Academic">Academic</option>
                                <option value="Career">Career</option>
                                <option value="Personal">Personal</option>
                                <option value="Health">Health</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="goal-priority">Priority</label>
                            <select
                                id="goal-priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="goal-date">Target Date</label>
                            <input
                                id="goal-date"
                                type="date"
                                name="targetDate"
                                value={formData.targetDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {editingId && (
                            <div className="form-group">
                                <label htmlFor="goal-status">Status</label>
                                <select
                                    id="goal-status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="goal-form-actions">
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingId
                                ? "Save Changes"
                                : "+ Create Goal"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="goals-list-section">
                <div className="goals-list-header">
                    <h2>Your Goals</h2>

                    <div className="goal-filters">
                        {["All", "Pending", "In Progress", "Completed"].map((status) => (
                            <button
                                type="button"
                                key={status}
                                className={`filter-pill ${
                                    filterStatus === status ? "active" : ""
                                }`}
                                onClick={() => setFilterStatus(status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading goals...</p>
                    </div>
                ) : filteredGoals.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">🌱</span>
                        <h3>
                            {goals.length === 0
                                ? "No goals yet"
                                : `No ${filterStatus.toLowerCase()} goals`}
                        </h3>
                        <p>
                            {goals.length === 0
                                ? "Create your first goal above and start growing."
                                : "Try selecting a different filter or create a new goal."}
                        </p>
                    </div>
                ) : (
                    <div className="goals-grid">
                        {filteredGoals.map((goal) => (
                            <div className="card goal-card" key={goal._id}>
                                <div className="goal-card-top">
                                    <span className="category-badge">{goal.category}</span>
                                    <span
                                        className={`priority ${(
                                            goal.priority || "Medium"
                                        ).toLowerCase()}`}
                                    >
                                        {goal.priority} Priority
                                    </span>
                                </div>

                                <h3>{goal.title}</h3>
                                <p className="goal-desc">
                                    {goal.description || "No description provided."}
                                </p>

                                <div className="goal-meta-row">
                                    <span className="target-date">
                                        Target:{" "}
                                        {new Date(goal.targetDate).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric"
                                        })}
                                    </span>

                                    <select
                                        className={`goal-status-select status-${goal.status
                                            .toLowerCase()
                                            .replace(" ", "-")}`}
                                        value={goal.status}
                                        onChange={(event) =>
                                            handleStatusChange(goal._id, event.target.value)
                                        }
                                        aria-label={`Change status for ${goal.title}`}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>

                                <div className="goal-card-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => handleEdit(goal)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-danger"
                                        onClick={() => handleDelete(goal._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Goals;
