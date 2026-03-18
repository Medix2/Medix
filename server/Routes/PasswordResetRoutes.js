const express = require("express");
const {
    requestPasswordReset,
    resetPasswordWithToken,
    adminResetPassword,
    validateResetToken
} = require("../Controllers/PasswordResetController");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");

const router = express.Router();

// Public routes (no auth required)
router.post("/request-reset", requestPasswordReset);
router.post("/reset-password", resetPasswordWithToken);
router.get("/validate-token/:token", validateResetToken);

// Admin only route
router.post("/admin-reset", requireSingIn, isAdmin, adminResetPassword);

module.exports = router;
