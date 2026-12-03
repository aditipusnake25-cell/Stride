function AuthVisual() {
    return (
        <aside className="auth-visual">
            <div className="auth-visual-decoration auth-visual-decoration-one" />
            <div className="auth-visual-decoration auth-visual-decoration-two" />

            <div className="auth-visual-content">
                <span className="auth-visual-kicker">
                    A little progress, every day
                </span>
                <h2>Every little step takes you somewhere.</h2>
                <p>
                    Stride helps you make time for your goals, build better habits,
                    and notice how much you grow along the way.
                </p>

                <div className="auth-illustration" aria-hidden="true">
                    <div className="auth-illustration-leaf leaf-one" />
                    <div className="auth-illustration-leaf leaf-two" />
                    <div className="auth-illustration-leaf leaf-three" />
                    <div className="auth-illustration-stem" />
                    <div className="auth-illustration-ground" />

                    <div className="auth-plan-card">
                        <div className="auth-plan-header">
                            <span className="auth-plan-mark">✓</span>
                            <span>
                                <small>TODAY'S PLAN</small>
                                <strong>Keep moving forward</strong>
                            </span>
                            <span className="auth-plan-menu">•••</span>
                        </div>

                        <div className="auth-plan-progress">
                            <div>
                                <span>Daily progress</span>
                                <strong>2 of 3 steps</strong>
                            </div>
                            <span className="auth-plan-bar"><i /></span>
                        </div>

                        <div className="auth-plan-task">
                            <span className="auth-plan-check">✓</span>
                            <span>Set one clear intention</span>
                        </div>
                        <div className="auth-plan-task">
                            <span className="auth-plan-check">✓</span>
                            <span>Make time to learn</span>
                        </div>
                        <div className="auth-plan-task">
                            <span className="auth-plan-empty" />
                            <span>Reflect on your day</span>
                        </div>
                    </div>

                    <div className="auth-growth-note">
                        <span className="auth-growth-note-icon">↗</span>
                        <span>
                            <strong>Progress, at your pace</strong>
                            <small>Small steps add up.</small>
                        </span>
                    </div>
                </div>
            </div>

            <span className="auth-visual-footer">
                Your journey is yours to grow.
            </span>
        </aside>
    );
}

export default AuthVisual;
