
import Challenge from "../models/Challenge.js";
import ChallengeParticipant from "../models/ChallengeParticipant.js";

// Create a new challenge
export const createChallenge = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            duration,
            difficulty
        } = req.body;

        if (!title || !description || !duration) {
            return res.status(400).json({
                success: false,
                message: "Title, description and duration are required."
            });
        }

        if (!Number.isInteger(Number(duration)) || Number(duration) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive whole number."
            });
        }

        const challenge = await Challenge.create({
            title,
            description,
            category,
            duration,
            difficulty
        });

        res.status(201).json({
            success: true,
            message: "Challenge created successfully!",
            challenge
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get all active challenges
export const getChallenges = async (req, res) => {
    try {
        const challenges = await Challenge.find({
            isActive: true
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: challenges.length,
            challenges
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Join a challenge
export const joinChallenge = async (req, res) => {
    try {
        const { challengeId } = req.params;

        const challenge = await Challenge.findById(challengeId);

        if (!challenge || !challenge.isActive) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found or inactive."
            });
        }

        const alreadyJoined = await ChallengeParticipant.findOne({
            user: req.user.id,
            challenge: challengeId,
            status: "Active"
        });

        if (alreadyJoined) {
            return res.status(400).json({
                success: false,
                message: "You have already joined this challenge."
            });
        }

        const participation = await ChallengeParticipant.create({
            user: req.user.id,
            challenge: challengeId
        });

        res.status(201).json({
            success: true,
            message: "You joined the challenge successfully!",
            participation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get challenges joined by the logged-in user
export const getMyChallenges = async (req, res) => {
    try {
        const participations = await ChallengeParticipant.find({
            user: req.user.id
        })
            .populate("challenge")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: participations.length,
            participations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update challenge progress
export const updateChallengeProgress = async (req, res) => {
    try {
        const { completedDays } = req.body;

        if (
            !Number.isInteger(completedDays) ||
            completedDays < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Completed days must be a non-negative whole number."
            });
        }

        const participation = await ChallengeParticipant.findOne({
            _id: req.params.id,
            user: req.user.id,
            status: "Active"
        }).populate("challenge");

        if (!participation) {
            return res.status(404).json({
                success: false,
                message: "Active challenge participation not found."
            });
        }

        if (completedDays > participation.challenge.duration) {
            return res.status(400).json({
                success: false,
                message: "Completed days cannot exceed challenge duration."
            });
        }

        const progress = Math.round(
            (completedDays / participation.challenge.duration) * 100
        );

        participation.completedDays = completedDays;
        participation.progress = progress;

        if (completedDays === participation.challenge.duration) {
            participation.status = "Completed";
            participation.completedAt = new Date();
        }

        await participation.save();

        res.status(200).json({
            success: true,
            message: "Challenge progress updated successfully!",
            participation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Leave a challenge
export const leaveChallenge = async (req, res) => {
    try {
        const participation = await ChallengeParticipant.findOne({
            _id: req.params.id,
            user: req.user.id,
            status: "Active"
        });

        if (!participation) {
            return res.status(404).json({
                success: false,
                message: "Active challenge participation not found."
            });
        }

        participation.status = "Dropped";

        await participation.save();

        res.status(200).json({
            success: true,
            message: "You left the challenge successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
