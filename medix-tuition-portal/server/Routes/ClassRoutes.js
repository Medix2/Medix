const express = require("express");
const router = express.Router();
const {
    createClass,
    getAllClasses,
    getClassById,
    updateClass,
    deleteClass,
} = require("../Controllers/ClassController");
const { requireSignIn, isAdmin } = require("../Middlewares/AuthMiddleware");

// Public
router.get("/", getAllClasses);
router.get("/:id", getClassById);

// Admin only
router.post("/", requireSignIn, isAdmin, createClass);
router.put("/:id", requireSignIn, isAdmin, updateClass);
router.delete("/:id", requireSignIn, isAdmin, deleteClass);

module.exports = router;
