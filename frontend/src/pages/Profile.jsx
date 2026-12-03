import { useEffect, useState } from "react";
import "../styles/Profile.css";

const API_URL = "https://stride-backend-isav.onrender.com/api/auth";

function Profile({ onProfileUpdate }) {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        createdAt: ""
    });

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [profileStatus, setProfileStatus] = useState({ type: "", text: "" });
    const [passwordStatus, setPasswordStatus] = useState({ type: "", text: "" });

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("stride-token");
            if (!token) {
                setProfileStatus({
                    type: "error",
                    text: "Please log in to view your profile."
                });
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/profile`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile.");
                }

                setProfile({
                    name: data.user?.name || "",
                    email: data.user?.email || "",
                    createdAt: data.user?.createdAt || ""
                });
            } catch (error) {
                setProfileStatus({ type: "error", text: error.message });
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleProfileChange = (event) => {
        setProfile({
            ...profile,
            [event.target.name]: event.target.value
        });
    };

    const handleProfileSubmit = async (event) => {
        event.preventDefault();
        setProfileStatus({ type: "", text: "" });

        const trimmedName = profile.name.trim();
        const trimmedEmail = profile.email.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmedName || !trimmedEmail) {
            setProfileStatus({
                type: "error",
                text: "Name and email cannot be empty."
            });
            return;
        }

        if (!emailPattern.test(trimmedEmail)) {
            setProfileStatus({
                type: "error",
                text: "Please enter a valid email address."
            });
            return;
        }

        const token = localStorage.getItem("stride-token");

        try {
            setSavingProfile(true);

            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update profile.");
            }

            setProfile({
                name: data.user.name,
                email: data.user.email,
                createdAt: data.user.createdAt || profile.createdAt
            });

            if (onProfileUpdate) {
                onProfileUpdate(data.user);
            }

            setProfileStatus({
                type: "success",
                text: "Profile updated successfully!"
            });
        } catch (error) {
            setProfileStatus({ type: "error", text: error.message });
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordChange = (event) => {
        setPasswords({
            ...passwords,
            [event.target.name]: event.target.value
        });
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setPasswordStatus({ type: "", text: "" });

        if (!passwords.currentPassword || !passwords.newPassword) {
            setPasswordStatus({
                type: "error",
                text: "Please fill in your current and new passwords."
            });
            return;
        }

        if (passwords.newPassword.length < 6) {
            setPasswordStatus({
                type: "error",
                text: "New password must contain at least 6 characters."
            });
            return;
        }

        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordStatus({
                type: "error",
                text: "New password and confirmation do not match."
            });
            return;
        }

        const token = localStorage.getItem("stride-token");

        try {
            setSavingPassword(true);

            const response = await fetch(`${API_URL}/change-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to change password.");
            }

            setPasswords({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setPasswordStatus({
                type: "success",
                text: data.message || "Password updated successfully!"
            });
        } catch (error) {
            setPasswordStatus({ type: "error", text: error.message });
        } finally {
            setSavingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-state">
                <p>Loading your profile...</p>
            </div>
        );
    }

    const joinedDate = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric"
          })
        : null;

    return (
        <div className="profile-page">
            <div className="page-header">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your personal information and account security.</p>
                </div>
            </div>

            <div className="card profile-hero-card">
                <div className="profile-hero-avatar">
                    {profile.name
                        ? profile.name.trim().charAt(0).toUpperCase()
                        : "U"}
                </div>

                <div className="profile-hero-info">
                    <h2>{profile.name || "Student"}</h2>
                    <p>{profile.email}</p>
                    {joinedDate && (
                        <span className="member-since">
                            Member since {joinedDate}
                        </span>
                    )}
                </div>
            </div>

            <div className="profile-sections-grid">
                <section className="card profile-section">
                    <h2>Personal Information</h2>
                    <p className="section-subtitle">
                        Update your display name and account email address.
                    </p>

                    {profileStatus.text && (
                        <div className={`status-banner ${profileStatus.type}`}>
                            <span>{profileStatus.text}</span>
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit}>
                        <div className="profile-form-group">
                            <label htmlFor="profile-name">Full Name</label>
                            <input
                                id="profile-name"
                                type="text"
                                name="name"
                                value={profile.name}
                                onChange={handleProfileChange}
                                placeholder="Enter your name"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="profile-email">Email Address</label>
                            <input
                                id="profile-email"
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleProfileChange}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={savingProfile}
                        >
                            {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                </section>

                <section className="card profile-section">
                    <h2>Change Password</h2>
                    <p className="section-subtitle">
                        Keep your account secure with a strong password.
                    </p>

                    {passwordStatus.text && (
                        <div className={`status-banner ${passwordStatus.type}`}>
                            <span>{passwordStatus.text}</span>
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="profile-form-group">
                            <label htmlFor="current-password">
                                Current Password
                            </label>
                            <input
                                id="current-password"
                                type="password"
                                name="currentPassword"
                                value={passwords.currentPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter current password"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="new-password">New Password</label>
                            <input
                                id="new-password"
                                type="password"
                                name="newPassword"
                                value={passwords.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Minimum 6 characters"
                                minLength="6"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="confirm-password">
                                Confirm New Password
                            </label>
                            <input
                                id="confirm-password"
                                type="password"
                                name="confirmPassword"
                                value={passwords.confirmPassword}
                                onChange={handlePasswordChange}
                                placeholder="Re-enter new password"
                                minLength="6"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={savingPassword}
                        >
                            {savingPassword ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}

export default Profile;
