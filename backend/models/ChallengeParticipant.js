
import mongoose from "mongoose";

const challengeParticipantSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        challenge: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Challenge",
            required: true
        },

        startDate: {
            type: Date,
            default: Date.now
        },

        completedDays: {
            type: Number,
            default: 0,
            min: 0
        },

        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        status: {
            type: String,
            enum: ["Active", "Completed", "Dropped"],
            default: "Active"
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const ChallengeParticipant = mongoose.model(
    "ChallengeParticipant",
    challengeParticipantSchema
);

export default ChallengeParticipant;
