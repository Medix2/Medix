const TargetGoal = require("../Models/TargetGoalModel");

/**
 * Get target goal settings (Public)
 */
const getTargetGoal = async (req, res) => {
    try {
        const targetGoal = await TargetGoal.getTargetGoal();
        return res.status(200).json({
            success: true,
            targetGoal
        });
    } catch (error) {
        console.error("Error fetching target goal:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch target goal settings",
            error: error.message
        });
    }
};

/**
 * Update target goal settings (Admin only)
 */
const updateTargetGoal = async (req, res) => {
    try {
        const { isVisible, targetDate, label } = req.body;

        let targetGoal = await TargetGoal.getTargetGoal();

        if (isVisible !== undefined) targetGoal.isVisible = isVisible;
        if (targetDate !== undefined) targetGoal.targetDate = new Date(targetDate);
        if (label !== undefined) targetGoal.label = label;

        await targetGoal.save();

        return res.status(200).json({
            success: true,
            message: "Target goal updated successfully",
            targetGoal
        });
    } catch (error) {
        console.error("Error updating target goal:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to update target goal",
            error: error.message
        });
    }
};

module.exports = {
    getTargetGoal,
    updateTargetGoal
};
