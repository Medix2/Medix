const express = require("express");
const {
  loginController,
  registerController,
  testController,
  forgotPasswordController,
  updateProfileController,
  getUsersByRoleController,
  getUserById,
  getTotalUsersController,
  getLeaderboardController,
  updateStreakController,
  uploadProfileController,
  updateUserByAdmin,
  deleteUserByAdmin,
  getUserAttemptStats,
  updateStudentGoals
} = require("../Controllers/AuthControllers");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const multer = require('multer');
const path = require('path');

// Multer Configuration for Max 200KB
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Ensure this directory exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Append extension
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 200 * 1024 }, // 200KB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed!'));
  }
});


//Route object
const route = express.Router();

//==================================Routes================================================

// Register post route
route.post("/register", registerController);

// Login post route
route.post("/login", loginController);

//Forgot Password
route.post("/forgot-password", forgotPasswordController);

// Test Route
route.get("/test", requireSingIn, isAdmin, testController);

//Protected user route
route.get("/user-auth", requireSingIn, (req, res) => {
  res.status(200).send({ ok: true });
});

//Protected admin route
route.get("/admin-auth", requireSingIn, isAdmin, (req, res) => {
  res.status(200).send({ ok: true });
});

//update profile
route.put("/profile", requireSingIn, updateProfileController);

// Get categorized users (Only Admin)
route.get("/categorized-users", requireSingIn, isAdmin, getUsersByRoleController);

// Get user
route.get("/user/:id", requireSingIn, getUserById);

// Public Statistics Routes
route.get("/total-users", getTotalUsersController);
route.get("/total-users", getTotalUsersController);
route.get("/leaderboard", getLeaderboardController);

// Streak Route
route.put("/streak", requireSingIn, updateStreakController);

// Profile Upload Route
route.post("/upload-profile", requireSingIn, (req, res, next) => {
  upload.single('photo')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading.
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: "File size too large. Max 200KB allowed." });
      }
      return res.status(500).json({ success: false, message: err.message });
    } else if (err) {
      // An unknown error occurred when uploading.
      return res.status(400).json({ success: false, message: err.message });
    }
    // Everything went fine.
    next();
  });
}, uploadProfileController);

// ========================= Admin User Management Routes =========================

// Update user by admin (Admin only)
route.put("/update-user/:id", requireSingIn, isAdmin, updateUserByAdmin);

// Delete user by admin (Admin only)
route.delete("/delete-user/:id", requireSingIn, isAdmin, deleteUserByAdmin);

// Get user attempt stats (for Manage Students)
route.get("/user-stats/:id", requireSingIn, isAdmin, getUserAttemptStats);

// ========================= Student Goal Setup =========================
// Update student goals and dream colleges (Student only)
route.put("/update-goals", requireSingIn, updateStudentGoals);

module.exports = route;