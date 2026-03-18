const express = require("express");
const router = express.Router();
const {
    getAllTeachers,
    getTeacherById,
    updateTeacherProfile,
    updateAvailability,
    getTeacherDashboard,
} = require("../Controllers/TeacherController");
const { requireSignIn, isTeacher } = require("../Middlewares/AuthMiddleware");

// Public — search teachers
router.get("/", getAllTeachers);
router.get("/profile/:id", getTeacherById);

// Teacher only
router.put("/profile", requireSignIn, isTeacher, updateTeacherProfile);
router.put("/availability", requireSignIn, isTeacher, updateAvailability);
router.get("/dashboard", requireSignIn, isTeacher, getTeacherDashboard);

module.exports = router;
