const express = require("express");
const router = express.Router();
const {
    createReview,
    getTeacherReviews,
    deleteReview,
} = require("../Controllers/ReviewController");
const { requireSignIn, isAdmin } = require("../Middlewares/AuthMiddleware");

// Student submits review
router.post("/", requireSignIn, createReview);

// Public — get teacher reviews
router.get("/teacher/:id", getTeacherReviews);

// Admin deletes review
router.delete("/:id", requireSignIn, isAdmin, deleteReview);

module.exports = router;
