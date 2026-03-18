const Booking = require("../Models/BookingModel");
const Review = require("../Models/ReviewModel");
const User = require("../Models/UserModel");

// Create booking (student) — handles both session and monthly
const createBooking = async (req, res) => {
    try {
        // NIC gate — student must have approved NIC
        const student = await User.findById(req.user._id);
        if (!student || student.nicStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Please upload and get your NIC verified before making bookings"
            });
        }

        const { teacher, subject, mode, notes, bookingType } = req.body;

        if (!teacher || !subject || !mode) {
            return res.status(400).json({ success: false, message: "Teacher, subject, and mode are required" });
        }

        const bookingData = {
            student: req.user._id,
            teacher,
            subject,
            mode,
            notes: notes || "",
            bookingType: bookingType || "session",
        };

        if (bookingType === "monthly") {
            // Monthly booking
            const { startDate, sessionsPerWeek, preferredDays, preferredTime, agreedMonthlyRate, durationMonths } = req.body;
            if (!startDate || !sessionsPerWeek) {
                return res.status(400).json({ success: false, message: "Start date and sessions per week are required for monthly bookings" });
            }

            // Calculate end date
            const start = new Date(startDate);
            const months = durationMonths || 1;
            const end = new Date(start);
            end.setMonth(end.getMonth() + months);

            bookingData.date = start; // Use start date as the primary date
            bookingData.timeSlot = { start: preferredTime || "TBD", end: "TBD" };
            bookingData.monthlyDetails = {
                startDate: start,
                endDate: end,
                sessionsPerWeek: sessionsPerWeek || 3,
                preferredDays: preferredDays || [],
                preferredTime: preferredTime || "",
                agreedMonthlyRate: agreedMonthlyRate || 0,
                durationMonths: months,
            };
        } else {
            // Session booking (existing flow)
            const { date, timeSlot } = req.body;
            if (!date || !timeSlot) {
                return res.status(400).json({ success: false, message: "Date and time slot are required for session bookings" });
            }
            bookingData.date = date;
            bookingData.timeSlot = timeSlot;
        }

        const booking = await Booking.create(bookingData);
        res.status(201).json({ success: true, message: "Booking request sent", booking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error creating booking", error: error.message });
    }
};

// Get student's bookings
const getStudentBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ student: req.user._id })
            .populate("teacher", "name photo city")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching bookings", error: error.message });
    }
};

// Get teacher's bookings (enhanced with full student info)
const getTeacherBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ teacher: req.user._id })
            .populate("student", "name email phone city photo")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching bookings", error: error.message });
    }
};

// Get single booking detail (teacher)
const getBookingDetailTeacher = async (req, res) => {
    try {
        const booking = await Booking.findOne({ _id: req.params.id, teacher: req.user._id })
            .populate("student", "name email phone city photo");

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        const studentBookingsWithMe = await Booking.countDocuments({
            student: booking.student._id,
            teacher: req.user._id,
        });
        const studentCompletedWithMe = await Booking.countDocuments({
            student: booking.student._id,
            teacher: req.user._id,
            status: "completed",
        });

        const review = await Review.findOne({ booking: booking._id });

        res.status(200).json({
            success: true,
            booking,
            studentStats: { totalBookings: studentBookingsWithMe, completedBookings: studentCompletedWithMe },
            review,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching booking", error: error.message });
    }
};

// Update booking status (teacher confirms/rejects)
const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!["confirmed", "active", "cancelled"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        // NIC gate — teacher must have approved NIC to accept bookings
        if (status === "confirmed" || status === "active") {
            const teacherUser = await User.findById(req.user._id);
            if (!teacherUser || teacherUser.nicStatus !== "approved") {
                return res.status(403).json({
                    success: false,
                    message: "Please upload and get your NIC verified before accepting bookings"
                });
            }
        }

        const booking = await Booking.findOne({ _id: req.params.id, teacher: req.user._id });
        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // For monthly bookings, confirmed → active
        if (booking.bookingType === "monthly" && status === "confirmed") {
            booking.status = "active";
        } else {
            booking.status = status;
        }
        await booking.save();

        res.status(200).json({ success: true, message: `Booking ${booking.status}`, booking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating booking", error: error.message });
    }
};

// Mark booking as completed
const completeBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            teacher: req.user._id,
            status: { $in: ["confirmed", "active"] },
        });

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found or not in active/confirmed state" });
        }

        booking.status = "completed";
        await booking.save();

        res.status(200).json({ success: true, message: "Booking marked as completed", booking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error completing booking", error: error.message });
    }
};

// Get all bookings (admin)
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({})
            .populate("student", "name email")
            .populate("teacher", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching bookings", error: error.message });
    }
};

module.exports = {
    createBooking,
    getStudentBookings,
    getTeacherBookings,
    getBookingDetailTeacher,
    updateBookingStatus,
    completeBooking,
    getAllBookings,
};
