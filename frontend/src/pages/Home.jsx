import { useState } from "react";
import ThemeToggle from "../components/common/ThemeToggle";
import "./Home.css";

const features = [
    {
        icon: "goals",
        title: "Daily Goals",
        description: "Turn bigger ambitions into clear priorities you can work toward."
    },
    {
        icon: "tasks",
        title: "Task Management",
        description: "Break each goal into practical steps and keep your day focused."
    },
    {
        icon: "challenges",
        title: "Challenges",
        description: "Build momentum with structured challenges and steady practice."
    },
    {
        icon: "learning",
        title: "Learning Tracker",
        description: "Keep useful lessons and the problems you have worked through."
    },
    {
        icon: "journal",
        title: "Daily Journal",
        description: "Reflect on your day, notice how you feel, and make space to reset."
    },
    {
        icon: "history",
        title: "Progress History",
        description: "Look back at your activity and recognize the progress you have made."
    }
];

const steps = [
    {
        number: "01",
        title: "Set your goals",
        description: "Choose the things you want to make time and space for."
    },
    {
        number: "02",
        title: "Complete daily tasks",
        description: "Move forward with small, focused actions each day."
    },
    {
        number: "03",
        title: "Track your learning",
        description: "Write down new ideas and challenges you have worked through."
    },
    {
        number: "04",
        title: "Review your progress",
        description: "Reflect on your journey and decide what to focus on next."
    }
];

const featureIcons = {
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
        <>
            <path d="M8 21h8m-4-4v4" />
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
            <path d="M7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" />
        </>
    ),
    learning: (
        <>
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
            <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8m-8 4h7" />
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
    )
};

function FeatureIcon({ name }) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
            className="landing-feature-icon"
        >
            {featureIcons[name]}
        </svg>
    );
}

function Home({ onNavigate, theme, onToggleTheme }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="home-page">
            <header className="landing-header">
                <div className="landing-nav-wrap">
                    <a className="landing-brand" href="#home" onClick={closeMenu}>
                        <span className="landing-brand-mark" aria-hidden="true">S</span>
                        <span>STRIDE</span>
                    </a>

                    <button
                        type="button"
                        className="landing-menu-button"
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? "×" : "☰"}
                    </button>

                    <nav
                        className={`landing-links ${menuOpen ? "open" : ""}`}
                        aria-label="Main navigation"
                    >
                        <a href="#home" onClick={closeMenu}>Home</a>
                        <a href="#about" onClick={closeMenu}>About</a>
                        <a href="#features" onClick={closeMenu}>Features</a>
                        <button
                            type="button"
                            onClick={() => {
                                closeMenu();
                                onNavigate("Login");
                            }}
                        >
                            Login
                        </button>
                    </nav>

                    <div className="landing-nav-actions">
                        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                        <button
                            type="button"
                            className="landing-button landing-button-primary landing-nav-cta"
                            onClick={() => onNavigate("Register")}
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            <main>
                <section className="landing-hero" id="home">
                    <div className="landing-container landing-hero-grid">
                        <div className="landing-hero-copy">
                            <p className="landing-eyebrow">
                                <span aria-hidden="true" />
                                A little progress, every day
                            </p>
                            <h1>
                                Small Steps.
                                <span>Big Progress.</span>
                            </h1>
                            <p className="landing-hero-description">
                                Your personal space to set goals, build better habits,
                                learn new things and track your everyday growth.
                            </p>
                            <div className="landing-hero-actions">
                                <button
                                    type="button"
                                    className="landing-button landing-button-primary"
                                    onClick={() => onNavigate("Register")}
                                >
                                    Get Started
                                    <span aria-hidden="true">→</span>
                                </button>
                                <a
                                    className="landing-button landing-button-secondary"
                                    href="#features"
                                >
                                    Explore Features
                                </a>
                            </div>
                            <p className="landing-hero-note">
                                A thoughtful way to make room for your growth.
                            </p>
                        </div>

                        <div
                            className="landing-hero-visual"
                            role="img"
                            aria-label="Illustration of a simple daily plan and steady progress"
                        >
                            <div className="growth-orbit orbit-one" />
                            <div className="growth-orbit orbit-two" />
                            <div className="growth-preview">
                                <div className="preview-top">
                                    <span className="preview-mark" aria-hidden="true">S</span>
                                    <div>
                                        <span className="preview-overline">YOUR GROWTH PLAN</span>
                                        <strong>A steady daily rhythm</strong>
                                    </div>
                                    <span className="preview-day">Today</span>
                                </div>
                                <div className="preview-divider" />
                                <div className="preview-focus">
                                    <span className="preview-caption">A SMALL STEP FOR TODAY</span>
                                    <p>Make time for what matters.</p>
                                    <div className="preview-progress" aria-hidden="true">
                                        <span />
                                    </div>
                                </div>
                                <div className="preview-task-list">
                                    <div className="preview-task">
                                        <span className="preview-task-check">✓</span>
                                        <span>Choose one clear priority</span>
                                    </div>
                                    <div className="preview-task">
                                        <span className="preview-task-number">02</span>
                                        <span>Take one focused step</span>
                                    </div>
                                    <div className="preview-task">
                                        <span className="preview-task-number">03</span>
                                        <span>Notice what you learned</span>
                                    </div>
                                </div>
                                <div className="preview-footer">
                                    <span className="preview-footer-dot" />
                                    Progress at your own pace
                                </div>
                            </div>
                            <div className="preview-side-note">
                                <span className="preview-side-icon" aria-hidden="true">
                                    <FeatureIcon name="goals" />
                                </span>
                                <span>
                                    <strong>One step at a time</strong>
                                    <small>Build a rhythm that lasts</small>
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="landing-about landing-section" id="about">
                    <div className="landing-container landing-about-grid">
                        <div className="landing-section-copy">
                            <p className="landing-section-label">A space to grow</p>
                            <h2>What is Stride?</h2>
                            <p>
                                Stride is a personal growth tracker made for student life.
                                It brings your goals, daily actions, learning and reflections
                                together in one calm, organized space.
                            </p>
                            <p>
                                Stay focused on what matters, build consistency at a
                                sustainable pace, and look back to see how far your small
                                steps have taken you.
                            </p>
                        </div>
                        <div className="landing-about-card">
                            <div className="about-card-heading">
                                <span className="about-card-symbol" aria-hidden="true">S</span>
                                <div>
                                    <span className="preview-overline">YOUR PERSONAL WORKSPACE</span>
                                    <strong>Growth, made manageable</strong>
                                </div>
                            </div>
                            <div className="about-principle">
                                <span>01</span>
                                <div>
                                    <strong>Find your focus</strong>
                                    <p>Give your goals a clear place to start.</p>
                                </div>
                            </div>
                            <div className="about-principle">
                                <span>02</span>
                                <div>
                                    <strong>Build consistency</strong>
                                    <p>Keep showing up in small, realistic ways.</p>
                                </div>
                            </div>
                            <div className="about-principle">
                                <span>03</span>
                                <div>
                                    <strong>See your progress</strong>
                                    <p>Reflect on the effort behind every step.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="landing-features landing-section" id="features">
                    <div className="landing-container">
                        <div className="landing-section-heading">
                            <p className="landing-section-label">Everything in one place</p>
                            <h2>Tools for your everyday growth</h2>
                            <p>
                                Simple ways to plan your day, keep learning and stay connected
                                to your goals.
                            </p>
                        </div>
                        <div className="landing-feature-grid">
                            {features.map((feature) => (
                                <article className="landing-feature-card" key={feature.title}>
                                    <span className="landing-feature-icon-wrap">
                                        <FeatureIcon name={feature.icon} />
                                    </span>
                                    <h3>{feature.title}</h3>
                                    <p>{feature.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="landing-process landing-section" id="how-it-works">
                    <div className="landing-container">
                        <div className="landing-section-heading">
                            <p className="landing-section-label">A simple rhythm</p>
                            <h2>How it works</h2>
                            <p>Keep your growth journey clear, practical and personal.</p>
                        </div>
                        <div className="landing-steps">
                            {steps.map((step) => (
                                <article className="landing-step" key={step.number}>
                                    <span className="landing-step-number">{step.number}</span>
                                    <h3>{step.title}</h3>
                                    <p>{step.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="landing-final">
                    <div className="landing-container landing-final-inner">
                        <div>
                            <p className="landing-section-label">Your next step starts here</p>
                            <h2>Start your growth journey today.</h2>
                            <p>Make a little room for progress, one day at a time.</p>
                        </div>
                        <button
                            type="button"
                            className="landing-button landing-button-light"
                            onClick={() => onNavigate("Register")}
                        >
                            Get Started
                            <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </section>
            </main>

            <footer className="landing-footer">
                <div className="landing-container landing-footer-inner">
                    <a className="landing-brand" href="#home">
                        <span className="landing-brand-mark" aria-hidden="true">S</span>
                        <span>STRIDE</span>
                    </a>
                    <p>Small Steps. Big Progress.</p>
                    <a href="#home">Back to top ↑</a>
                </div>
            </footer>
        </div>
    );
}

export default Home;
