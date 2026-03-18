const Review = require("../Models/ReviewModel");
const TeacherProfile = require("../Models/TeacherProfileModel");
const Booking = require("../Models/BookingModel");

// Create review (student, only after completed booking)
const createReview = async (req, res) => {
    try {
        const { booking: bookingId, rating, comment } = req.body;

        if (!bookingId || !rating) {
            return res.status(400).json({ success: false, message: "Booking ID and rating are required" });
        }

        // Verify booking is completed and belongs to this student
        const booking = await Booking.findOne({
            _id: bookingId,
            student: req.user._id,
            status: "completed",
        });

        if (!booking) {
            return res.status(400).json({ success: false, message: "Invalid or incomplete booking" });
        }

        // Check for existing review
        const existingReview = await Review.findOne({ booking: bookingId });
        if (existingReview) {
            return res.status(400).json({ success: false, message: "Review already submitted for this booking" });
        }

        const review = await Review.create({
            student: req.user._id,
            teacher: booking.teacher,
            booking: bookingId,
            rating,
            comment: comment || "",
        });

        // Update teacher's average rating
        const allReviews = await Review.find({ teacher: booking.teacher });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        await TeacherProfile.findOneAndUpdate(
            { userId: booking.teacher },
            { rating: Math.round(avgRating * 10) / 10, totalReviews: allReviews.length }
        );

        res.status(201).json({ success: true, message: "Review submitted", review });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error submitting review", error: error.message });
    }
};

// Get teacher reviews (enhanced — includes booking subject + date)
const getTeacherReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ teacher: req.params.id })
            .populate("student", "name email phone city photo")
            .populate("booking", "subject date mode timeSlot")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching reviews", error: error.message });
    }
};

// Delete review (admin)
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        // Recalculate teacher rating
        const allReviews = await Review.find({ teacher: review.teacher });
        const avgRating = allReviews.length > 0
            ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
            : 0;

        await TeacherProfile.findOneAndUpdate(
            { userId: review.teacher },
            { rating: Math.round(avgRating * 10) / 10, totalReviews: allReviews.length }
        );

        res.status(200).json({ success: true, message: "Review deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting review", error: error.message });
    }
};

module.exports = {
    createReview,
    getTeacherReviews,
    deleteReview,
};
