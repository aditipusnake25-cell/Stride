
import Goal from "../models/Goal.js";


export const createGoal = async (req, res) => {
    try {
        const { title, description, category, priority, targetDate } = req.body;

        if (!title || !targetDate) {
            return res.status(400).json({
                success: false,
                message: "Title and target date are required."
            });
        }

        const goal = await Goal.create({
            user: req.user.id,
            title,
            description,
            category,
            priority,
            targetDate
        });

        res.status(201).json({
            success: true,
            message: "Goal created successfully!",
            goal
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create goal.",
            error: error.message
        });
    }
};

export const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: goals.length,
            goals
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch goals."
        });
    }
};

export const updateGoal = async (req, res) => {
    try {
        const goal = await Goal.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: "Goal not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Goal updated successfully!",
            goal
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update goal.",
            error: error.message
        });
    }
};

export const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: "Goal not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Goal deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete goal."
        });
    }
};
