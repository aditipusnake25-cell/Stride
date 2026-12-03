
import Goal from "../models/Goal.js";
import DailyTask from "../models/DailyTask.js";
import ChallengeParticipant from "../models/ChallengeParticipant.js";
import DailyLog from "../models/DailyLog.js";

export const getDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        // Today's date range
        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        // Fetch dashboard data together
        const [
            totalGoals,
            completedGoals,
            todayTasks,
            activeChallenges,
            completedChallenges,
            recentJournals,
            totalTasks,
            completedTasks
        ] = await Promise.all([

            Goal.countDocuments({
                user: userId
            }),

            Goal.countDocuments({
                user: userId,
                status: "Completed"
            }),

            DailyTask.find({
                user: userId,
                taskDate: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            })
                .populate("goal", "title")
                .sort({ createdAt: -1 }),

            ChallengeParticipant.find({
                user: userId,
                status: "Active"
            })
                .populate("challenge"),

            ChallengeParticipant.find({
                user: userId,
                status: "Completed"
            })
                .populate("challenge"),

            DailyLog.find({
                user: userId
            })
                .sort({ logDate: -1 })
                .limit(5),

            DailyTask.countDocuments({
                user: userId
            }),

            DailyTask.countDocuments({
                user: userId,
                status: "Completed"
            })
        ]);

        // Today's task statistics
        const todayTotalTasks = todayTasks.length;

        const todayCompletedTasks = todayTasks.filter(
            (task) => task.status === "Completed"
        ).length;

        const todayProgress = todayTotalTasks === 0
            ? 0
            : Math.round(
                (todayCompletedTasks / todayTotalTasks) * 100
            );

        // Overall goal progress
        const goalProgress = totalGoals === 0
            ? 0
            : Math.round(
                (completedGoals / totalGoals) * 100
            );

        // Overall task progress
        const taskProgress = totalTasks === 0
            ? 0
            : Math.round(
                (completedTasks / totalTasks) * 100
            );

        // Dashboard response
        res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully!",

            dashboard: {
                goals: {
                    total: totalGoals,
                    completed: completedGoals,
                    progress: goalProgress
                },

                todayTasks: {
                    total: todayTotalTasks,
                    completed: todayCompletedTasks,
                    pending: todayTotalTasks - todayCompletedTasks,
                    progress: todayProgress,
                    tasks: todayTasks
                },

                overallTasks: {
                    total: totalTasks,
                    completed: completedTasks,
                    progress: taskProgress
                },

                challenges: {
                    active: activeChallenges.length,
                    completed: completedChallenges.length,
                    activeChallenges,
                    completedChallenges
                },

                recentJournals
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
