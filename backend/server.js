import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

// Security and request middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "https://stride-6s2c-c98uysqmi-aditipusnake25-cell.vercel.app"
}));

app.use(express.json({ limit: "10kb" }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/journals", journalRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/health", healthRoutes);

// Home Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Stride API!"
    });
});

// Error Handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// Start Server
const startServer = async () => {
    try {
        console.log("Connecting to MongoDB...");

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Stride Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();