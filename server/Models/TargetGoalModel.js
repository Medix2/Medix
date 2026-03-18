const mongoose = require("mongoose");

const targetGoalSchema = new mongoose.Schema({
    // Visibility
    isVisible: { type: Boolean, default: true },

    // Target date for countdown
    targetDate: { type: Date, default: () => new Date(Date.now() + 142 * 24 * 60 * 60 * 1000) },

    // Label customization
    label: { type: String, default: "Target Goal" }
}, { timestamps: true });

// Singleton pattern — ensure only one document exists
targetGoalSchema.statics.getTargetGoal = async function () {
    let targetGoal = await this.findOne();
    if (!targetGoal) {
        targetGoal = await this.create({});
    }
    return targetGoal;
};

module.exports = mongoose.model("TargetGoal", targetGoalSchema);
