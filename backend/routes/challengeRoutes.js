
import express from "express";

import {
    createChallenge,
    getChallenges,
    joinChallenge,
    getMyChallenges,
    updateChallengeProgress,
    leaveChallenge
} from "../controllers/challengeController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All challenge routes require login
router.use(authMiddleware);

// Create and view challenges
router.post("/", createChallenge);
router.get("/", getChallenges);

// Join and view personal challenges
router.post("/:challengeId/join", joinChallenge);
router.get("/my-challenges", getMyChallenges);

// Update progress and leave a challenge
router.put("/progress/:id", updateChallengeProgress);
router.put("/leave/:id", leaveChallenge);

export default router;
