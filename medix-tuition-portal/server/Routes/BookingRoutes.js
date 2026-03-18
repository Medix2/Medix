const express = require("express");
const router = express.Router();
const {
    createBooking,
    getStudentBookings,
    getTeacherBookings,
    getBookingDetailTeacher,
    updateBookingStatus,
    completeBooking,
    getAllBookings,
} = require("../Controllers/BookingController");
const { requireSignIn, isTeacher, isAdmin } = require("../Middlewares/AuthMiddleware");

// Student
router.post("/", requireSignIn, createBooking);
router.get("/student", requireSignIn, getStudentBookings);

// Teacher
router.get("/teacher", requireSignIn, isTeacher, getTeacherBookings);
router.get("/teacher/:id", requireSignIn, isTeacher, getBookingDetailTeacher);
router.put("/:id/status", requireSignIn, isTeacher, updateBookingStatus);
router.put("/:id/complete", requireSignIn, isTeacher, completeBooking);

// Admin
router.get("/all", requireSignIn, isAdmin, getAllBookings);

module.exports = router;
