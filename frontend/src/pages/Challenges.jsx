import { useEffect, useState } from "react";
import "../styles/Challenges.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/challenges";

function Challenges() {
    const [challenges, setChallenges] = useState([]);
    const [myChallenges, setMyChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
    const [progressValues, setProgressValues] = useState({});
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const fetchChallenges = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setStatusMessage({
                    type: "error",
                    text: "Please log in to explore challenges."
                });
                setLoading(false);
                return;
            }

            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [challengeResponse, myResponse] = await Promise.all([
                    fetch(API_URL, { headers }),
                    fetch(`${API_URL}/my-challenges`, { headers })
                ]);

                const challengeData = await challengeResponse.json();
                const myData = await myResponse.json();

                if (!challengeResponse.ok) {
                    throw new Error(
                        challengeData.message || "Unable to load challenges."
                    );
                }

                if (!myResponse.ok) {
                    throw new Error(
                        myData.message || "Unable to load your challenges."
                    );
                }

                setChallenges(
                    Array.isArray(challengeData.challenges)
                        ? challengeData.challenges
                        : []
                );
                setMyChallenges(
                    Array.isArray(myData.participations)
                        ? myData.participations
                        : []
                );
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchChallenges();
    }, [reloadCount]);

    const getChallengeId = (item) => {
        return item.challenge?._id || item.challenge;
    };

    const isJoined = (challengeId) => {
        return myChallenges.some((item) => {
            return (
                getChallengeId(item)?.toString() === challengeId.toString() &&
                item.status === "Active"
            );
        });
    };

    const joinChallenge = async (challengeId) => {
        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${API_URL}/${challengeId}/join`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to join challenge.");
            }

            setStatusMessage({
                type: "success",
                text: "You joined the challenge successfully!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const saveProgressDays = async (participant, nextDays) => {
        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        const completedDays = Number(nextDays);
        const duration = participant.challenge?.duration || 0;

        if (!Number.isInteger(completedDays) || completedDays < 0) {
            setStatusMessage({
                type: "error",
                text: "Please enter a valid whole number of completed days."
            });
            return;
        }

        if (completedDays > duration) {
            setStatusMessage({
                type: "error",
                text: `Completed days cannot exceed ${duration} days.`
            });
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/progress/${participant._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ completedDays })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update progress.");
            }

            setProgressValues({
                ...progressValues,
                [participant._id]: completedDays
            });

            setStatusMessage({
                type: "success",
                text:
                    completedDays === duration
                        ? "Congratulations! Challenge completed!"
                        : "Challenge progress updated!"
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const leaveChallenge = async (participantId) => {
        if (!window.confirm("Are you sure you want to leave this challenge?")) {
            return;
        }

        const token = localStorage.getItem("stride-token");
        setStatusMessage({ type: "", text: "" });

        try {
            const response = await fetch(`${API_URL}/leave/${participantId}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to leave challenge.");
            }

            setStatusMessage({
                type: "success",
                text: "You left the challenge."
            });
            setReloadCount(reloadCount + 1);
        } catch (error) {
            setStatusMessage({ type: "error", text: error.message });
        }
    };

    const visibleMyChallenges = myChallenges.filter(
        (item) => item.status === "Active" || item.status === "Completed"
    );

    const activeChallenges = myChallenges.filter(
        (item) => item.status === "Active"
    );

    const completedChallenges = myChallenges.filter(
        (item) => item.status === "Completed"
    );

    return (
        <div className="challenges-page">
            <div className="page-header">
                <div>
                    <h1>Challenges</h1>
                    <p>Build daily discipline by joining structured growth challenges.</p>
                </div>
            </div>

            <div className="challenge-summary">
                <div className="challenge-stat-card">
                    <span>Available Challenges</span>
                    <strong>{challenges.length}</strong>
                </div>

                <div className="challenge-stat-card">
                    <span>Active Challenges</span>
                    <strong>{activeChallenges.length}</strong>
                </div>

                <div className="challenge-stat-card highlight">
                    <span>Completed Challenges</span>
                    <strong>{completedChallenges.length}</strong>
                </div>
            </div>

            {statusMessage.text && (
                <div className={`status-banner ${statusMessage.type}`}>
                    <span>{statusMessage.text}</span>
                </div>
            )}

            <section className="challenge-section">
                <div className="section-head">
                    <h2>My Challenges</h2>
                    <p>Track your active streaks and completed milestones.</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading your challenges...</p>
                    </div>
                ) : visibleMyChallenges.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">🚀</span>
                        <h3>You haven't joined any challenges yet</h3>
                        <p>Pick an available challenge below to get started.</p>
                    </div>
                ) : (
                    <div className="challenge-grid">
                        {visibleMyChallenges.map((item) => {
                            const challenge = item.challenge;
                            if (!challenge || typeof challenge !== "object") {
                                return null;
                            }

                            const currentDays =
                                progressValues[item._id] ?? item.completedDays ?? 0;

                            return (
                                <div
                                    className="card challenge-card joined-card"
                                    key={item._id}
                                >
                                    <div className="challenge-card-top">
                                        <span className="challenge-category">
                                            {challenge.category}
                                        </span>
                                        <span
                                            className={`challenge-status ${
                                                item.status === "Completed"
                                                    ? "status-completed"
                                                    : "status-active"
                                            }`}
                                        >
                                            {item.status}
                                        </span>
                                    </div>

                                    <h3>{challenge.title}</h3>
                                    <p className="challenge-desc">
                                        {challenge.description}
                                    </p>

                                    <div className="progress-details">
                                        <span>Progress</span>
                                        <strong>{item.progress || 0}%</strong>
                                    </div>

                                    <div className="challenge-progress-track">
                                        <div
                                            className="challenge-progress-fill"
                                            style={{
                                                width: `${Math.min(
                                                    item.progress || 0,
                                                    100
                                                )}%`
                                            }}
                                        />
                                    </div>

                                    <p className="challenge-days">
                                        {item.completedDays || 0} of {challenge.duration} days completed
                                    </p>

                                    {item.status === "Active" && (
                                        <div className="challenge-controls">
                                            <label
                                                className="progress-label"
                                                htmlFor={`days-${item._id}`}
                                            >
                                                Update completed days
                                            </label>

                                            <div className="progress-input-row">
                                                <input
                                                    id={`days-${item._id}`}
                                                    className="progress-input"
                                                    type="number"
                                                    min="0"
                                                    max={challenge.duration}
                                                    value={currentDays}
                                                    onChange={(event) =>
                                                        setProgressValues({
                                                            ...progressValues,
                                                            [item._id]: event.target.value
                                                        })
                                                    }
                                                />
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    disabled={
                                                        (item.completedDays || 0) >=
                                                        challenge.duration
                                                    }
                                                    onClick={() =>
                                                        saveProgressDays(
                                                            item,
                                                            (item.completedDays || 0) + 1
                                                        )
                                                    }
                                                >
                                                    +1 Day
                                                </button>
                                            </div>

                                            <div className="challenge-actions">
                                                <button
                                                    type="button"
                                                    className="btn-primary"
                                                    onClick={() =>
                                                        saveProgressDays(item, currentDays)
                                                    }
                                                >
                                                    Save Progress
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={() => leaveChallenge(item._id)}
                                                >
                                                    Leave
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="challenge-section">
                <div className="section-head">
                    <h2>Explore Challenges</h2>
                    <p>Choose a challenge and start building consistency.</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading available challenges...</p>
                    </div>
                ) : challenges.length === 0 ? (
                    <div className="empty-state-card">
                        <span className="empty-state-icon">🌱</span>
                        <h3>No challenges available</h3>
                        <p>Available challenges from the platform will appear here.</p>
                    </div>
                ) : (
                    <div className="challenge-grid">
                        {challenges.map((challenge) => {
                            const joined = isJoined(challenge._id);

                            return (
                                <div className="card challenge-card" key={challenge._id}>
                                    <div className="challenge-card-top">
                                        <span className="challenge-category">
                                            {challenge.category}
                                        </span>
                                        <span
                                            className={`difficulty-tag difficulty-${(
                                                challenge.difficulty || "Medium"
                                            ).toLowerCase()}`}
                                        >
                                            {challenge.difficulty}
                                        </span>
                                    </div>

                                    <h3>{challenge.title}</h3>
                                    <p className="challenge-desc">
                                        {challenge.description}
                                    </p>

                                    <div className="challenge-footer">
                                        <span className="challenge-duration">
                                            Duration · {challenge.duration} days
                                        </span>

                                        <button
                                            type="button"
                                            className={
                                                joined ? "btn-secondary" : "btn-primary"
                                            }
                                            disabled={joined}
                                            onClick={() => joinChallenge(challenge._id)}
                                        >
                                            {joined ? "Active" : "Join Challenge"}
                                        </button>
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

export default Challenges;
