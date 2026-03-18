const express = require("express");
const router = express.Router();
const {
    getDashboardStats,
    getAllStudents,
    getStudentDetail,
    updateStudent,
    getAllTeachersAdmin,
    getTeacherDetail,
    updateTeacher,
    updateTeacherProfile,
    approveTeacher,
    getAllBookingsAdmin,
    getBookingDetail,
    updateBookingStatusAdmin,
    deleteUser,
    getNicPendingUsers,
    approveNic,
    rejectNic,
} = require("../Controllers/AdminController");
const { requireSignIn, isAdmin } = require("../Middlewares/AuthMiddleware");

// Dashboard
router.get("/dashboard", requireSignIn, isAdmin, getDashboardStats);

// Students
router.get("/students", requireSignIn, isAdmin, getAllStudents);
router.get("/students/:id", requireSignIn, isAdmin, getStudentDetail);
router.put("/students/:id", requireSignIn, isAdmin, updateStudent);

// Teachers
router.get("/teachers", requireSignIn, isAdmin, getAllTeachersAdmin);
router.get("/teachers/:id", requireSignIn, isAdmin, getTeacherDetail);
router.put("/teachers/:id", requireSignIn, isAdmin, updateTeacher);
router.put("/teachers/:id/profile", requireSignIn, isAdmin, updateTeacherProfile);
router.put("/teachers/:id/approve", requireSignIn, isAdmin, approveTeacher);

// Bookings
router.get("/bookings", requireSignIn, isAdmin, getAllBookingsAdmin);
router.get("/bookings/:id", requireSignIn, isAdmin, getBookingDetail);
router.put("/bookings/:id/status", requireSignIn, isAdmin, updateBookingStatusAdmin);

// NIC Verification
router.get("/nic/pending", requireSignIn, isAdmin, getNicPendingUsers);
router.put("/nic/:id/approve", requireSignIn, isAdmin, approveNic);
router.put("/nic/:id/reject", requireSignIn, isAdmin, rejectNic);

// Users
router.delete("/users/:id", requireSignIn, isAdmin, deleteUser);

module.exports = router;
