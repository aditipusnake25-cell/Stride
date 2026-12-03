import express from "express";

import {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    changePassword
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    validateRegister,
    validateLogin
} from "../middleware/validateMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", validateRegister, registerUser);
router.post("/login", validateLogin, loginUser);

// Protected routes
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.put("/change-password", authMiddleware, changePassword);

export default router;