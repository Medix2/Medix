const express = require("express");
const router = express.Router();
const {
    createSubject,
    getAllSubjects,
    updateSubject,
    deleteSubject,
} = require("../Controllers/SubjectController");
const { requireSignIn, isAdmin } = require("../Middlewares/AuthMiddleware");

// Public
router.get("/", getAllSubjects);

// Admin only
router.post("/", requireSignIn, isAdmin, createSubject);
router.put("/:id", requireSignIn, isAdmin, updateSubject);
router.delete("/:id", requireSignIn, isAdmin, deleteSubject);

module.exports = router;
