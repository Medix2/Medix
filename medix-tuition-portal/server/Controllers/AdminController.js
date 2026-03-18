const User = require("../Models/UserModel");
const TeacherProfile = require("../Models/TeacherProfileModel");
const Booking = require("../Models/BookingModel");
const Review = require("../Models/ReviewModel");
const Class = require("../Models/ClassModel");
const Subject = require("../Models/SubjectModel");

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 0 });
        const totalTeachers = await User.countDocuments({ role: 1 });
        const approvedTeachers = await User.countDocuments({ role: 1, isApproved: true });
        const pendingApprovals = await User.countDocuments({ role: 1, isApproved: false });
        const totalBookings = await Booking.countDocuments();
        const completedBookings = await Booking.countDocuments({ status: "completed" });
        const pendingBookings = await Booking.countDocuments({ status: "pending" });
        const confirmedBookings = await Booking.countDocuments({ status: "confirmed" });
        const cancelledBookings = await Booking.countDocuments({ status: "cancelled" });
        const totalClasses = await Class.countDocuments();
        const totalSubjects = await Subject.countDocuments();
        const totalReviews = await Review.countDocuments();

        // Recent activity
        const recentBookings = await Booking.find({})
            .populate("student", "name")
            .populate("teacher", "name")
            .sort({ createdAt: -1 })
            .limit(5);

        const recentStudents = await User.find({ role: 0 })
            .select("name email city createdAt")
            .sort({ createdAt: -1 })
            .limit(5);

        const recentTeachers = await User.find({ role: 1 })
            .select("name email city isApproved createdAt")
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            stats: {
                totalStudents,
                totalTeachers,
                approvedTeachers,
                pendingApprovals,
                totalBookings,
                completedBookings,
                pendingBookings,
                confirmedBookings,
                cancelledBookings,
                totalClasses,
                totalSubjects,
                totalReviews,
            },
            recentBookings,
            recentStudents,
            recentTeachers,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching stats", error: error.message });
    }
};

// ─────────────────────────────────────────────
// STUDENTS
// ─────────────────────────────────────────────
const getAllStudents = async (req, res) => {
    try {
        const { search, city, sort } = req.query;
        const filter = { role: 0 };

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
            ];
        }
        if (city) filter.city = { $regex: city, $options: "i" };

        let sortOption = { createdAt: -1 };
        if (sort === "name") sortOption = { name: 1 };
        if (sort === "oldest") sortOption = { createdAt: 1 };

        const students = await User.find(filter).select("-password").sort(sortOption);

        // Attach booking count for each student
        const studentsWithStats = await Promise.all(
            students.map(async (s) => {
                const bookingCount = await Booking.countDocuments({ student: s._id });
                const completedCount = await Booking.countDocuments({ student: s._id, status: "completed" });
                return { ...s.toObject(), bookingCount, completedCount };
            })
        );

        res.status(200).json({ success: true, students: studentsWithStats });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching students", error: error.message });
    }
};

// Get single student detail
const getStudentDetail = async (req, res) => {
    try {
        const student = await User.findById(req.params.id).select("-password");
        if (!student || student.role !== 0) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        const bookings = await Booking.find({ student: student._id })
            .populate("teacher", "name email city")
            .sort({ createdAt: -1 });

        const reviews = await Review.find({ student: student._id })
            .populate("teacher", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, student, bookings, reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching student", error: error.message });
    }
};

// Edit student
const updateStudent = async (req, res) => {
    try {
        const { name, phone, city, email } = req.body;
        const student = await User.findByIdAndUpdate(
            req.params.id,
            { name, phone, city, email },
            { new: true, runValidators: true }
        ).select("-password");

        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        res.status(200).json({ success: true, message: "Student updated", student });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating student", error: error.message });
    }
};

// ─────────────────────────────────────────────
// TEACHERS
// ─────────────────────────────────────────────
const getAllTeachersAdmin = async (req, res) => {
    try {
        const { search, city, status, sort } = req.query;
        const filter = { role: 1 };

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
            ];
        }
        if (city) filter.city = { $regex: city, $options: "i" };
        if (status === "approved") filter.isApproved = true;
        if (status === "pending") filter.isApproved = false;

        let sortOption = { createdAt: -1 };
        if (sort === "name") sortOption = { name: 1 };
        if (sort === "oldest") sortOption = { createdAt: 1 };

        const teachers = await User.find(filter).select("-password").sort(sortOption);

        const teachersWithProfiles = await Promise.all(
            teachers.map(async (teacher) => {
                const profile = await TeacherProfile.findOne({ userId: teacher._id });
                const bookingCount = await Booking.countDocuments({ teacher: teacher._id });
                const completedCount = await Booking.countDocuments({ teacher: teacher._id, status: "completed" });
                return { ...teacher.toObject(), profile, bookingCount, completedCount };
            })
        );

        res.status(200).json({ success: true, teachers: teachersWithProfiles });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching teachers", error: error.message });
    }
};

// Get single teacher detail
const getTeacherDetail = async (req, res) => {
    try {
        const teacher = await User.findById(req.params.id).select("-password");
        if (!teacher || teacher.role !== 1) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const profile = await TeacherProfile.findOne({ userId: teacher._id });

        const bookings = await Booking.find({ teacher: teacher._id })
            .populate("student", "name email phone")
            .sort({ createdAt: -1 });

        const reviews = await Review.find({ teacher: teacher._id })
            .populate("student", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, teacher, profile, bookings, reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching teacher", error: error.message });
    }
};

// Edit teacher user details
const updateTeacher = async (req, res) => {
    try {
        const { name, phone, city, email } = req.body;
        const teacher = await User.findByIdAndUpdate(
            req.params.id,
            { name, phone, city, email },
            { new: true, runValidators: true }
        ).select("-password");

        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        res.status(200).json({ success: true, message: "Teacher updated", teacher });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating teacher", error: error.message });
    }
};

// Edit teacher profile (admin override)
const updateTeacherProfile = async (req, res) => {
    try {
        const { bio, subjects, qualifications, experience, hourlyRate, teachingMode, location } = req.body;
        const profile = await TeacherProfile.findOneAndUpdate(
            { userId: req.params.id },
            { bio, subjects, qualifications, experience, hourlyRate, teachingMode, location },
            { new: true }
        );

        if (!profile) {
            return res.status(404).json({ success: false, message: "Teacher profile not found" });
        }

        res.status(200).json({ success: true, message: "Teacher profile updated", profile });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating profile", error: error.message });
    }
};

// Approve / Reject teacher
const approveTeacher = async (req, res) => {
    try {
        const { isApproved } = req.body;
        const teacher = await User.findByIdAndUpdate(
            req.params.id,
            { isApproved },
            { new: true }
        ).select("-password");

        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        res.status(200).json({
            success: true,
            message: isApproved ? "Teacher approved" : "Teacher rejected",
            teacher,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating teacher", error: error.message });
    }
};

// ─────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────
const getAllBookingsAdmin = async (req, res) => {
    try {
        const { status, mode, search, dateFrom, dateTo } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (mode) filter.mode = mode;
        if (dateFrom || dateTo) {
            filter.date = {};
            if (dateFrom) filter.date.$gte = new Date(dateFrom);
            if (dateTo) filter.date.$lte = new Date(dateTo);
        }

        let bookings = await Booking.find(filter)
            .populate("student", "name email phone city")
            .populate("teacher", "name email phone city")
            .sort({ createdAt: -1 });

        // Apply search on populated fields
        if (search) {
            const s = search.toLowerCase();
            bookings = bookings.filter(
                (b) =>
                    b.student?.name?.toLowerCase().includes(s) ||
                    b.teacher?.name?.toLowerCase().includes(s) ||
                    b.subject?.toLowerCase().includes(s)
            );
        }

        // Stats
        const totalBookings = await Booking.countDocuments();
        const pendingCount = await Booking.countDocuments({ status: "pending" });
        const confirmedCount = await Booking.countDocuments({ status: "confirmed" });
        const completedCount = await Booking.countDocuments({ status: "completed" });
        const cancelledCount = await Booking.countDocuments({ status: "cancelled" });

        res.status(200).json({
            success: true,
            bookings,
            stats: { totalBookings, pendingCount, confirmedCount, completedCount, cancelledCount },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching bookings", error: error.message });
    }
};

// Get single booking detail
const getBookingDetail = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("student", "name email phone city photo")
            .populate("teacher", "name email phone city photo");

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // Get teacher profile for extra info
        const teacherProfile = await TeacherProfile.findOne({ userId: booking.teacher._id });

        // Check if review exists
        const review = await Review.findOne({ booking: booking._id })
            .populate("student", "name");

        res.status(200).json({ success: true, booking, teacherProfile, review });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching booking", error: error.message });
    }
};

// Admin update booking status
const updateBookingStatusAdmin = async (req, res) => {
    try {
        const { status } = req.body;
        if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        res.status(200).json({ success: true, message: `Booking ${status}`, booking });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating booking", error: error.message });
    }
};

// ─────────────────────────────────────────────
// DELETE USER
// ─────────────────────────────────────────────
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Cascade cleanup
        if (user.role === 1) {
            await TeacherProfile.findOneAndDelete({ userId: user._id });
            await Review.deleteMany({ teacher: user._id });
        }
        if (user.role === 0) {
            await Review.deleteMany({ student: user._id });
        }
        await Booking.deleteMany({ $or: [{ student: user._id }, { teacher: user._id }] });

        res.status(200).json({ success: true, message: "User and associated data deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting user", error: error.message });
    }
};

// ─────────────────────────────────────────────
// NIC VERIFICATION
// ─────────────────────────────────────────────
const getNicPendingUsers = async (req, res) => {
    try {
        const users = await User.find({ nicStatus: "pending" })
            .select("name email phone role city nicImage nicStatus createdAt")
            .sort({ updatedAt: -1 });

        res.status(200).json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching NIC requests", error: error.message });
    }
};

const approveNic = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { nicStatus: "approved", nicRejectReason: "" },
            { new: true }
        ).select("-password");

        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        res.status(200).json({ success: true, message: "NIC approved", user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error approving NIC", error: error.message });
    }
};

const rejectNic = async (req, res) => {
    try {
        const { reason } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { nicStatus: "rejected", nicRejectReason: reason || "Your NIC was rejected. Please upload a clear image." },
            { new: true }
        ).select("-password");

        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        res.status(200).json({ success: true, message: "NIC rejected", user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error rejecting NIC", error: error.message });
    }
};

module.exports = {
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
};
