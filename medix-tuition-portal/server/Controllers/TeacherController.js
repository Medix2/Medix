const TeacherProfile = require("../Models/TeacherProfileModel");
const User = require("../Models/UserModel");
const Review = require("../Models/ReviewModel");
const Booking = require("../Models/BookingModel");

// Get all approved teachers (with search/filter)
const getAllTeachers = async (req, res) => {
    try {
        const { subject, city, mode, minRate, maxRate, sort } = req.query;

        // Find approved teacher users
        const teacherFilter = { role: 1, isApproved: true };
        if (city) teacherFilter.city = { $regex: city, $options: "i" };

        const approvedTeachers = await User.find(teacherFilter).select("_id");
        const teacherIds = approvedTeachers.map(t => t._id);

        // Build profile filter
        const profileFilter = { userId: { $in: teacherIds } };
        if (subject) profileFilter.subjects = { $regex: subject, $options: "i" };
        if (mode) profileFilter.teachingMode = { $in: [mode, "both"] };
        if (minRate || maxRate) {
            profileFilter.hourlyRate = {};
            if (minRate) profileFilter.hourlyRate.$gte = Number(minRate);
            if (maxRate) profileFilter.hourlyRate.$lte = Number(maxRate);
        }

        // Sort options
        let sortOption = {};
        if (sort === "rating") sortOption = { rating: -1 };
        else if (sort === "price-low") sortOption = { hourlyRate: 1 };
        else if (sort === "price-high") sortOption = { hourlyRate: -1 };
        else if (sort === "experience") sortOption = { experience: -1 };
        else sortOption = { rating: -1 };

        const profiles = await TeacherProfile.find(profileFilter)
            .populate("userId", "name email phone city photo")
            .sort(sortOption);

        res.status(200).json({ success: true, teachers: profiles });
    } catch (error) {
        console.error("Get teachers error:", error);
        res.status(500).json({ success: false, message: "Error fetching teachers", error: error.message });
    }
};

// Get single teacher profile
const getTeacherById = async (req, res) => {
    try {
        const profile = await TeacherProfile.findOne({ userId: req.params.id })
            .populate("userId", "name email phone city photo");

        if (!profile) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        // Get reviews
        const reviews = await Review.find({ teacher: req.params.id })
            .populate("student", "name photo")
            .sort({ createdAt: -1 })
            .limit(10);

        res.status(200).json({ success: true, teacher: profile, reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching teacher", error: error.message });
    }
};

// Update own teacher profile
const updateTeacherProfile = async (req, res) => {
    try {
        const { bio, subjects, qualifications, experience, hourlyRate, monthlyRate, serviceType, teachingMode, location } = req.body;

        const profile = await TeacherProfile.findOneAndUpdate(
            { userId: req.user._id },
            { bio, subjects, qualifications, experience, hourlyRate, monthlyRate, serviceType, teachingMode, location },
            { new: true }
        );

        if (!profile) {
            return res.status(404).json({ success: false, message: "Teacher profile not found" });
        }

        res.status(200).json({ success: true, message: "Profile updated", profile });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating profile", error: error.message });
    }
};

// Update availability
const updateAvailability = async (req, res) => {
    try {
        const { availability } = req.body;
        const profile = await TeacherProfile.findOneAndUpdate(
            { userId: req.user._id },
            { availability },
            { new: true }
        );

        if (!profile) {
            return res.status(404).json({ success: false, message: "Teacher profile not found" });
        }

        res.status(200).json({ success: true, message: "Availability updated", profile });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating availability", error: error.message });
    }
};

// Teacher dashboard stats
const getTeacherDashboard = async (req, res) => {
    try {
        const teacherId = req.user._id;

        const totalBookings = await Booking.countDocuments({ teacher: teacherId });
        const pendingBookings = await Booking.countDocuments({ teacher: teacherId, status: "pending" });
        const completedBookings = await Booking.countDocuments({ teacher: teacherId, status: "completed" });
        const upcomingBookings = await Booking.find({
            teacher: teacherId,
            status: "confirmed",
            date: { $gte: new Date() },
        })
            .populate("student", "name photo")
            .sort({ date: 1 })
            .limit(5);

        const profile = await TeacherProfile.findOne({ userId: teacherId });

        res.status(200).json({
            success: true,
            stats: {
                totalBookings,
                pendingBookings,
                completedBookings,
                rating: profile?.rating || 0,
                totalReviews: profile?.totalReviews || 0,
            },
            upcomingBookings,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching dashboard", error: error.message });
    }
};

module.exports = {
    getAllTeachers,
    getTeacherById,
    updateTeacherProfile,
    updateAvailability,
    getTeacherDashboard,
};
