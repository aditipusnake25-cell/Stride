import mongoose from "mongoose";

export const getHealthStatus = (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(200).json({
        success: true,
        message: "Stride API is running!",
        server: "Running",
        database: databaseConnected ? "Connected" : "Disconnected",
        timestamp: new Date()
    });
};