// Validate user registration
export const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Name, email and password must be valid text."
        });
    }

    if (!name.trim() || !email.trim() || !password.trim()) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 6 characters."
        });
    }

    next();
};


// Validate user login
export const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Email and password must be valid text."
        });
    }

    if (!email.trim() || !password.trim()) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required."
        });
    }

    next();
};