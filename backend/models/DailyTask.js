
import mongoose from "mongoose";

const dailyTaskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        goal: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Goal",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        taskDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["Pending", "Completed"],
            default: "Pending"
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

const DailyTask = mongoose.model("DailyTask", dailyTaskSchema);

export default DailyTask;
