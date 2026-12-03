import { useEffect, useState } from "react";
import "../styles/Tasks.css";

const TASK_API = "https://stride-backend-isav.onrender.com/api/tasks";
const GOAL_API = "https://stride-backend-isav.onrender.com/api/goals";

function getTodayLocalDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatInputDate(dateValue) {
    if (!dateValue) return getTodayLocalDate();
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return getTodayLocalDate();
    return parsed.toISOString().slice(0, 10);
}

function DailyTasks({ onNavigate }) {
    const [tasks, setTasks] = useState([]);
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [editingTask, setEditingTask] = useState(null);
    const [filterType, setFilterType] = useState("All");
    const [reloadCount, setReloadCount] = useState(0);

    const [formData, setFormData] = useState({
        goal: "",
        title: "",
        description: "",
        taskDate: getTodayLocalDate(),
        status: "Pending"
    });

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setStatusMessage({
                    type: "error",
                    text: "Please log in to manage your tasks."
                });
                setLoading(false);
                return;
            }

            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [taskResponse, goalResponse] = await Promise.all([
                    fetch(TASK_API, { headers }),
                    fetch(GOAL_API, { headers })
                ]);

                const taskData = await taskResponse.json();
                const goalData = await goalResponse.json();

                if (!taskResponse.ok) {
                    throw new Error(taskData.message || "Unable to load tasks.");
                }

                if (!goalResponse.ok) {
                    throw new Error(goalData.message || "Unable to load goals.");
                }

                setTasks(Array.isArray(taskData.tasks) ? taskData.tasks : []);
                setGoals(Array.isArray(goalData.goals) ? goalData.goals : []);
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [reloadCount]);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const resetForm = () => {
        setEditingTask(null);
        setFormData({
            goal: "",
            title: "",
            description: "",
            taskDate: getTodayLocalDate(),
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
                text: "Please log in before saving a task."
            });
            return;
        }

        if (!formData.title.trim() || !formData.taskDate) {
            setStatusMessage({
                type: "error",
                text: "Task title and date are required."
            });
            return;
        }

        if (!editingTask && !formData.goal) {
            setStatusMessage({
                type: "error",
                text: "Please select a related goal."
            });
            return;
        }

        try {
            setSubmitting(true);

            const url = editingTask
                ? `${TASK_API}/${editingTask._id}`
                : TASK_API;

            const bodyPayload = editingTask
                ? {
                      title: formData.title.trim(),
                      description: formData.description.trim(),
                      taskDate: formData.taskDate,
                      status: formData.status
                  }
                : {
                      goal: formData.goal,
                      title: formData.title.trim(),
                      description: formData.description.trim(),
                      taskDate: formData.taskDate
                  };

            const response = await fetch(url, {
                method: editingTask ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(bodyPayload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save task.");
            }

            setStatusMessage({
                type: "success",
                text: editingTask
                    ? "Daily task updated successfully!"
                    : "Daily task created successfully!"
            });
            resetForm();
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const startEditing = (task) => {
        setEditingTask(task);
        setStatusMessage({ type: "", text: "" });
        setFormData({
            goal: task.goal?._id || "",
            title: task.title || "",
            description: task.description || "",
            taskDate: formatInputDate(task.taskDate),
            status: task.status || "Pending"
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const updateTaskStatus = async (task, newStatus) => {
        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${TASK_API}/${task._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update task.");
            }

            setStatusMessage({
                type: "success",
                text: `Task marked as ${newStatus}.`
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const deleteTask = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${TASK_API}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete task.");
            }

            if (editingTask && editingTask._id === id) {
                resetForm();
            }

            setStatusMessage({
                type: "success",
                text: "Task deleted successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const formatDisplayDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";
        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const todayStr = getTodayLocalDate();
    const completedTasks = tasks.filter((task) => task.status === "Completed").length;
    const pendingTasks = tasks.length - completedTasks;

    const filteredTasks = tasks.filter((task) => {
        if (filterType === "Today") {
            return formatInputDate(task.taskDate) === todayStr;
        }
        if (filterType === "Pending") {
            return task.status === "Pending";
        }
        if (filterType === "Completed") {
            return task.status === "Completed";
        }
        return true;
    });

    return (
        <div className="daily-tasks-page">
            <div className="page-header">
                <div>
                    <h1>Daily Tasks</h1>
                    <p>Turn your long-term goals into focused daily actions.</p>
                </div>

                <span className="tasks-badge">
                    {completedTasks}/{tasks.length} Completed
                </span>
            </div>

            <div className="daily-task-summary">
                <div className="task-summary-card">
                    <span>Total Tasks</span>
                    <strong>{tasks.length}</strong>
                </div>

                <div className="task-summary-card highlight">
                    <span>Completed</span>
                    <strong>{completedTasks}</strong>
                </div>

                <div className="task-summary-card">
                    <span>Pending</span>
                    <strong>{pendingTasks}</strong>
                </div>
            </div>

            {statusMessage.text && (
                <div className={`status-banner ${statusMessage.type}`}>
                    <span>{statusMessage.text}</span>
                </div>
            )}

            <div className="card daily-task-form">
                <h2>{editingTask ? "Edit Daily Task" : "Create a Daily Task"}</h2>
                <p className="form-subtitle">
                    {editingTask
                        ? `Updating task linked to "${editingTask.goal?.title || "Goal"}"`
                        : "Connect every task to one of your goals to stay aligned."}
                </p>

                {!loading && goals.length === 0 && !editingTask && (
                    <div className="no-goals-notice">
                        <span>Create at least one goal before adding daily tasks.</span>
                        {onNavigate && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => onNavigate("My Goals")}
                            >
                                Go to My Goals
                            </button>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="task-form-grid">
                        <div className="task-field">
                            <label htmlFor="task-title">Task Title</label>
                            <input
                                id="task-title"
                                type="text"
                                name="title"
                                placeholder="Example: Solve 3 array problems"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {!editingTask ? (
                            <div className="task-field">
                                <label htmlFor="task-goal">Related Goal</label>
                                <select
                                    id="task-goal"
                                    name="goal"
                                    value={formData.goal}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a goal</option>
                                    {goals.map((goal) => (
                                        <option key={goal._id} value={goal._id}>
                                            {goal.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className="task-field">
                                <label htmlFor="task-status">Status</label>
                                <select
                                    id="task-status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>
                        )}

                        <div className="task-field">
                            <label htmlFor="task-date">Task Date</label>
                            <input
                                id="task-date"
                                type="date"
                                name="taskDate"
                                value={formData.taskDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="task-field">
                        <label htmlFor="task-description">Description (Optional)</label>
                        <textarea
                            id="task-description"
                            name="description"
                            placeholder="Add helpful notes or steps..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                        />
                    </div>

                    <div className="task-form-actions">
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={submitting || (!editingTask && goals.length === 0)}
                        >
                            {submitting
                                ? "Saving..."
                                : editingTask
                                ? "Save Changes"
                                : "+ Add Task"}
                        </button>

                        {editingTask && (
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

            <div className="daily-task-list-section">
                <div className="task-list-header">
                    <h2>Your Tasks</h2>

                    <div className="task-filters">
                        {["All", "Today", "Pending", "Completed"].map((tab) => (
                            <button
                                type="button"
                                key={tab}
                                className={`filter-pill ${
                                    filterType === tab ? "active" : ""
                                }`}
                                onClick={() => setFilterType(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading tasks...</p>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">📝</span>
                        <h3>
                            {tasks.length === 0
                                ? "No tasks yet"
                                : `No ${filterType.toLowerCase()} tasks`}
                        </h3>
                        <p>
                            {tasks.length === 0
                                ? "Create your first daily task above."
                                : "Try switching filters or add a new task."}
                        </p>
                    </div>
                ) : (
                    <div className="daily-task-list">
                        {filteredTasks.map((task) => {
                            const isCompleted = task.status === "Completed";

                            return (
                                <div
                                    className={`card daily-task-card ${
                                        isCompleted ? "is-completed" : ""
                                    }`}
                                    key={task._id}
                                >
                                    <div className="daily-task-details">
                                        <input
                                            type="checkbox"
                                            className="task-checkbox"
                                            checked={isCompleted}
                                            onChange={() =>
                                                updateTaskStatus(
                                                    task,
                                                    isCompleted ? "Pending" : "Completed"
                                                )
                                            }
                                            aria-label={`Mark ${task.title} as ${
                                                isCompleted ? "Pending" : "Completed"
                                            }`}
                                        />

                                        <div className="task-info">
                                            <h3>{task.title}</h3>
                                            {task.description && (
                                                <p className="task-desc">{task.description}</p>
                                            )}

                                            <div className="task-meta">
                                                <span className="task-goal-tag">
                                                    ◎ {task.goal?.title || "Goal"}
                                                </span>
                                                <span className="task-date-tag">
                                                    📅 {formatDisplayDate(task.taskDate)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="daily-task-actions">
                                        <span
                                            className={`task-status-badge ${
                                                isCompleted ? "completed" : "pending"
                                            }`}
                                        >
                                            {task.status}
                                        </span>

                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => startEditing(task)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={() => deleteTask(task._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DailyTasks;
