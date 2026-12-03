
import DailyTask from "../models/DailyTask.js";
import Goal from "../models/Goal.js";

export const createTask = async (req, res) => {
    try {
        const { goal, title, description, taskDate } = req.body;

        if (!goal || !title || !taskDate) {
            return res.status(400).json({
                success: false,
                message: "Goal, title and task date are required."
            });
        }

        const existingGoal = await Goal.findOne({
            _id: goal,
            user: req.user.id
        });

        if (!existingGoal) {
            return res.status(404).json({
                success: false,
                message: "Goal not found."
            });
        }

        const task = await DailyTask.create({
            user: req.user.id,
            goal,
            title,
            description,
            taskDate
        });

        res.status(201).json({
            success: true,
            message: "Daily task created successfully!",
            task
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create task.",
            error: error.message
        });
    }
};

export const getTasks = async (req, res) => {
    try {
        const tasks = await DailyTask.find({
            user: req.user.id
        })
            .populate("goal", "title")
            .sort({ taskDate: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks.",
            error: error.message
        });
    }
};

export const updateTask = async (req, res) => {
    try {
        const { title, description, taskDate, status } = req.body;

        const updates = {};

        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (taskDate !== undefined) updates.taskDate = taskDate;
        if (status !== undefined) {
            updates.status = status;
            updates.completedAt =
                status === "Completed" ? new Date() : null;
        }

        const task = await DailyTask.findOneAndUpdate(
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

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Daily task updated successfully!",
            task
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update task.",
            error: error.message
        });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const task = await DailyTask.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Daily task deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete task."
        });
    }
};
