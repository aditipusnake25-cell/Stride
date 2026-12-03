
import mongoose from "mongoose";

const dailyLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        learning: {
            type: String,
            trim: true,
            default: ""
        },

        problemsFaced: {
            type: String,
            trim: true,
            default: ""
        },

        reflection: {
            type: String,
            trim: true,
            default: ""
        },

        mood: {
            type: String,
            enum: ["Happy", "Motivated", "Neutral", "Stressed", "Sad"],
            default: "Neutral"
        },

        logDate: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

const DailyLog = mongoose.model("DailyLog", dailyLogSchema);

export default DailyLog;
