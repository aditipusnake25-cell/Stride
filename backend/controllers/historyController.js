
import Goal from "../models/Goal.js";
import DailyTask from "../models/DailyTask.js";
import ChallengeParticipant from "../models/ChallengeParticipant.js";
import DailyLog from "../models/DailyLog.js";

// Helper function to validate date strings
const isValidDate = (date) => {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(new Date(`${date}T00:00:00`).getTime()) &&
        new Date(`${date}T00:00:00`).toISOString().slice(0, 10) === date;
};


// Get complete activity history
export const getHistory = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const taskFilter = {
            user: req.user.id
        };

        const journalFilter = {
            user: req.user.id
        };

        if (startDate && !isValidDate(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date. Use YYYY-MM-DD format."
            });
        }

        if (endDate && !isValidDate(endDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid end date. Use YYYY-MM-DD format."
            });
        }

        if (startDate && endDate && startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date."
            });
        }

        if (startDate || endDate) {
            const dateFilter = {};

            if (startDate) {
                dateFilter.$gte = new Date(`${startDate}T00:00:00`);
            }

            if (endDate) {
                dateFilter.$lte = new Date(`${endDate}T23:59:59.999`);
            }

            taskFilter.taskDate = dateFilter;
            journalFilter.logDate = dateFilter;
        }

        const [tasks, journals] = await Promise.all([
            DailyTask.find(taskFilter)
                .populate("goal", "title")
                .sort({ taskDate: -1 }),

            DailyLog.find(journalFilter)
                .sort({ logDate: -1 })
        ]);

        const history = [
            ...tasks.map((task) => ({
                type: "Task",
                date: task.taskDate,
                title: task.title,
                status: task.status,
                goal: task.goal
            })),

            ...journals.map((journal) => ({
                type: "Journal",
                date: journal.logDate,
                learning: journal.learning,
                problemsFaced: journal.problemsFaced,
                reflection: journal.reflection,
                mood: journal.mood
            }))
        ];

        history.sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        res.status(200).json({
            success: true,
            count: history.length,
            history
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get overall progress statistics
export const getProgressOverview = async (req, res) => {
    try {
        const userId = req.user.id;

        const [
            totalGoals,
            completedGoals,
            totalTasks,
            completedTasks,
            activeChallenges,
            completedChallenges,
            totalJournals
        ] = await Promise.all([
            Goal.countDocuments({ user: userId }),

            Goal.countDocuments({
                user: userId,
                status: "Completed"
            }),

            DailyTask.countDocuments({ user: userId }),

            DailyTask.countDocuments({
                user: userId,
                status: "Completed"
            }),

            ChallengeParticipant.countDocuments({
                user: userId,
                status: "Active"
            }),

            ChallengeParticipant.countDocuments({
                user: userId,
                status: "Completed"
            }),

            DailyLog.countDocuments({ user: userId })
        ]);

        const taskCompletionRate = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        const goalCompletionRate = totalGoals === 0
            ? 0
            : Math.round((completedGoals / totalGoals) * 100);

        res.status(200).json({
            success: true,
            overview: {
                totalGoals,
                completedGoals,
                goalCompletionRate,

                totalTasks,
                completedTasks,
                taskCompletionRate,

                activeChallenges,
                completedChallenges,

                totalJournals
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get weekly progress for the last 7 days
export const getWeeklyProgress = async (req, res) => {
    try {
        const userId = req.user.id;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - 6);

        const weekEnd = new Date(today);
        weekEnd.setHours(23, 59, 59, 999);

        const tasks = await DailyTask.find({
            user: userId,
            taskDate: {
                $gte: weekStart,
                $lte: weekEnd
            }
        });

        const weeklyProgress = [];

        for (let i = 0; i < 7; i++) {
            const currentDate = new Date(weekStart);
            currentDate.setDate(weekStart.getDate() + i);

            const nextDate = new Date(currentDate);
            nextDate.setDate(currentDate.getDate() + 1);

            const dayTasks = tasks.filter((task) => {
                const taskDate = new Date(task.taskDate);

                return taskDate >= currentDate &&
                    taskDate < nextDate;
            });

            const totalTasks = dayTasks.length;

            const completedTasks = dayTasks.filter(
                (task) => task.status === "Completed"
            ).length;

            const completionRate = totalTasks === 0
                ? 0
                : Math.round((completedTasks / totalTasks) * 100);

            weeklyProgress.push({
                date: currentDate.toISOString().slice(0, 10),

                day: currentDate.toLocaleDateString("en-US", {
                    weekday: "short"
                }),

                totalTasks,
                completedTasks,
                completionRate
            });
        }

        res.status(200).json({
            success: true,
            weeklyProgress
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
