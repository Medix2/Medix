const express = require("express");
const router = express.Router();
const {
    registerController,
    loginController,
    userAuthController,
    teacherAuthController,
    adminAuthController,
    getUserProfile,
    updateProfileController,
    uploadPhotoController,
    uploadNicController,
} = require("../Controllers/AuthController");
const { requireSignIn, isTeacher, isAdmin } = require("../Middlewares/AuthMiddleware");
const { uploadPhoto, uploadNic } = require("../Middlewares/UploadMiddleware");

// Public routes
router.post("/register", uploadPhoto.single("photo"), registerController);
router.post("/login", loginController);

// Protected auth verification routes
router.get("/user-auth", requireSignIn, userAuthController);
router.get("/teacher-auth", requireSignIn, isTeacher, teacherAuthController);
router.get("/admin-auth", requireSignIn, isAdmin, adminAuthController);

// Profile routes
router.get("/profile", requireSignIn, getUserProfile);
router.put("/profile", requireSignIn, updateProfileController);
router.post("/upload-photo", requireSignIn, uploadPhoto.single("photo"), uploadPhotoController);
router.post("/upload-nic", requireSignIn, uploadNic.single("nic"), uploadNicController);

module.exports = router;
