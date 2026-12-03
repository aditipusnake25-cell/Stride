
import express from "express";

import {
    getHistory,
    getProgressOverview,
    getWeeklyProgress
} from "../controllers/historyController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Get activity history
router.get("/", getHistory);

// Get overall progress statistics
router.get("/overview", getProgressOverview);

// Get weekly progress
router.get("/weekly", getWeeklyProgress);

export default router;
