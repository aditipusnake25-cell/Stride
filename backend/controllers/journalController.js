
import DailyLog from "../models/DailyLog.js";

// Create a daily journal entry
export const createJournal = async (req, res) => {
    try {
        const {
            learning,
            problemsFaced,
            reflection,
            mood,
            logDate
        } = req.body;

        if (!learning && !problemsFaced && !reflection) {
            return res.status(400).json({
                success: false,
                message: "Please add something to your daily journal."
            });
        }

        const selectedDate = logDate ? new Date(logDate) : new Date();

        if (Number.isNaN(selectedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid journal date."
            });
        }

        const startOfDay = new Date(selectedDate);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(selectedDate);
        endOfDay.setHours(23, 59, 59, 999);

        const existingLog = await DailyLog.findOne({
            user: req.user.id,
            logDate: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        if (existingLog) {
            return res.status(409).json({
                success: false,
                message: "A journal entry already exists for this date. Please update it instead."
            });
        }

        const dailyLog = await DailyLog.create({
            user: req.user.id,
            learning,
            problemsFaced,
            reflection,
            mood,
            logDate: selectedDate
        });

        res.status(201).json({
            success: true,
            message: "Daily journal created successfully!",
            dailyLog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get all journal entries of logged-in user
export const getJournals = async (req, res) => {
    try {
        const journals = await DailyLog.find({
            user: req.user.id
        }).sort({ logDate: -1 });

        res.status(200).json({
            success: true,
            count: journals.length,
            journals
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get a single journal entry
export const getJournalById = async (req, res) => {
    try {
        const journal = await DailyLog.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!journal) {
            return res.status(404).json({
                success: false,
                message: "Journal entry not found."
            });
        }

        res.status(200).json({
            success: true,
            journal
        });

    } catch (error) {
        const statusCode = error.name === "CastError" ? 400 : 500;

        res.status(statusCode).json({
            success: false,
            message: error.name === "CastError"
                ? "Invalid journal ID."
                : error.message
        });
    }
};


// Update a journal entry
export const updateJournal = async (req, res) => {
    try {
        const allowedFields = [
            "learning",
            "problemsFaced",
            "reflection",
            "mood",
            "logDate"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update."
            });
        }

        if (updates.logDate !== undefined) {
            const selectedDate = new Date(updates.logDate);

            if (Number.isNaN(selectedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid journal date."
                });
            }

            updates.logDate = selectedDate;
        }

        const journal = await DailyLog.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!journal) {
            return res.status(404).json({
                success: false,
                message: "Journal entry not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Journal updated successfully!",
            journal
        });

    } catch (error) {
        const statusCode = error.name === "CastError" ? 400 : 500;

        res.status(statusCode).json({
            success: false,
            message: error.name === "CastError"
                ? "Invalid journal ID."
                : error.message
        });
    }
};


// Delete a journal entry
export const deleteJournal = async (req, res) => {
    try {
        const journal = await DailyLog.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!journal) {
            return res.status(404).json({
                success: false,
                message: "Journal entry not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Journal deleted successfully!"
        });

    } catch (error) {
        const statusCode = error.name === "CastError" ? 400 : 500;

        res.status(statusCode).json({
            success: false,
            message: error.name === "CastError"
                ? "Invalid journal ID."
                : error.message
        });
    }
};
