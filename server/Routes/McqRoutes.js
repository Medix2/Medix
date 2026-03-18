const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const {
    addMCQ,
    getAllMCQs,
    getMCQById,
    getMCQsByIds,
    getMCQsByTopic,
    updateMCQ,
    deleteMCQ,
    deleteMultipleMCQs,
    getChapterMcqCountsByDifficulty
} = require("../Controllers/McqControllers");

const route = express.Router();

// Create MCQ
route.post("/create-mcq", requireSingIn, isAdmin, addMCQ);

// Update MCQ
route.put("/update-mcq/:id", requireSingIn, isAdmin, updateMCQ);

// Get All MCQs with pagination
route.get("/get-mcqs", getAllMCQs);

// Get MCQs by Topic with pagination
route.get("/topic/:topicId", getMCQsByTopic);

// Get MCQs by IDs (POST for large ID arrays)
route.post("/bulk-fetch", getMCQsByIds);

// Get Single MCQ
route.get("/single-mcq/:id", getMCQById);

// Delete MCQ
route.delete("/delete-mcq/:id", requireSingIn, isAdmin, deleteMCQ);

// Delete Multiple MCQs
route.delete("/delete-multiple-mcqs", requireSingIn, isAdmin, deleteMultipleMCQs);

// Get chapter MCQ counts by difficulty
route.post("/chapter-mcq-counts", getChapterMcqCountsByDifficulty);


module.exports = route;
