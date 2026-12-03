import { useState } from "react";
import ThemeToggle from "../components/common/ThemeToggle";
import "./MainLayout.css";

const navigationGroups = [
    {
        label: "Workspace",
        items: [
            { name: "Dashboard", icon: "dashboard" },
            { name: "My Goals", icon: "goals" },
            { name: "Daily Tasks", icon: "tasks" }
        ]
    },
    {
        label: "Growth",
        items: [
            { name: "Challenges", icon: "challenges" },
            { name: "Learnings", icon: "learnings" },
            { name: "Daily Journal", icon: "journal" },
            { name: "History", icon: "history" }
        ]
    },
    {
        label: "Account",
        items: [{ name: "Profile", icon: "profile" }]
    }
];

const pageSubtitles = {
    Dashboard: "Your goals, daily actions, and progress at a glance",
    "My Goals": "Set clear priorities and track what matters",
    "Daily Tasks": "Turn long-term goals into focused daily actions",
    Challenges: "Build consistency through small daily commitments",
    Learnings: "Capture useful lessons and challenges overcome",
    "Daily Journal": "Make space to reflect on your day",
    History: "Review your activity and progress over time",
    Profile: "Manage your personal details and account security"
};

const iconShapes = {
    dashboard: (
        <>
            <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </>
    ),
    goals: (
        <>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="4.5" />
            <circle cx="12" cy="12" r="1" />
        </>
    ),
    tasks: (
        <>
            <path d="m8 12 2.5 2.5L16.5 8.5" />
            <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
        </>
    ),
    challenges: (
        <path d="m13 2-3 8h7l-6 12 1-9H5l8-11Z" />
    ),
    learnings: (
        <>
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
            <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" />
            <path d="M8 7h8m-8 4h7" />
        </>
    ),
    journal: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </>
    ),
    history: (
        <>
            <path d="M3 12a9 9 0 1 0 2.4-6.1L3 8" />
            <path d="M3 3v5h5m4-1v5l3 2" />
        </>
    ),
    profile: (
        <>
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
        </>
    )
};

function NavigationIcon({ name }) {
    return (
        <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
        >
            {iconShapes[name]}
        </svg>
    );
}

function MainLayout({
    children,
    activePage,
    onNavigate,
    onLogout,
    user,
    theme,
    onToggleTheme
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const userName = user?.name || "Student";
    const userInitial = userName.trim().charAt(0).toUpperCase() || "S";

    const handleSelectPage = (pageName) => {
        onNavigate(pageName);
        setMobileMenuOpen(false);
    };

    return (
        <div className="main-layout">
            {mobileMenuOpen && (
                <button
                    type="button"
                    className="sidebar-overlay"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                />
            )}

            <aside className={`sidebar ${mobileMenuOpen ? "open" : ""}`}>
                <div className="sidebar-top">
                    <a
                        className="brand"
                        href="#dashboard"
                        onClick={(event) => {
                            event.preventDefault();
                            handleSelectPage("Dashboard");
                        }}
                    >
                        <span className="brand-icon" aria-hidden="true">S</span>
                        <span className="brand-copy">
                            <strong>STRIDE</strong>
                            <span className="brand-tag">Small Steps. Big Progress.</span>
                        </span>
                    </a>

                    <button
                        type="button"
                        className="mobile-close-btn"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>

                <nav className="sidebar-nav" aria-label="Main navigation">
                    {navigationGroups.map((group) => (
                        <div className="nav-group" key={group.label}>
                            <p className="menu-label">{group.label}</p>
                            {group.items.map((item) => (
                                <button
                                    type="button"
                                    className={`nav-item ${
                                        activePage === item.name ? "active" : ""
                                    }`}
                                    key={item.name}
                                    onClick={() => handleSelectPage(item.name)}
                                    aria-current={activePage === item.name ? "page" : undefined}
                                >
                                    <NavigationIcon name={item.icon} />
                                    <span className="nav-text">{item.name}</span>
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-quote">
                        <span className="sidebar-quote-mark" aria-hidden="true">“</span>
                        <p>Progress, at your pace.</p>
                        <span>One intentional step at a time.</span>
                    </div>

                    <button
                        type="button"
                        onClick={onLogout}
                        className="logout-button"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                            <path d="M10 17l5-5-5-5m5 5H3" />
                            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                        </svg>
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            <div className="main-content">
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            type="button"
                            className="mobile-menu-btn"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={mobileMenuOpen}
                        >
                            <span aria-hidden="true">☰</span>
                        </button>

                        <div className="topbar-title">
                            <h1>{activePage}</h1>
                            <p>{pageSubtitles[activePage] || "Your personal growth workspace"}</p>
                        </div>
                    </div>

                    <div className="topbar-actions">
                        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                        <button
                            type="button"
                            className="profile-chip"
                            onClick={() => handleSelectPage("Profile")}
                            title="Go to Profile"
                        >
                            <span className="profile-avatar">{userInitial}</span>
                            <span className="profile-meta">
                                <strong>{userName}</strong>
                                <span>{user?.email || "My Account"}</span>
                            </span>
                            <svg className="profile-chevron" viewBox="0 0 16 16" aria-hidden="true">
                                <path d="m4 6 4 4 4-4" />
                            </svg>
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    <div className="page-container">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
