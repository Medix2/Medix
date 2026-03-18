const jwt = require("jsonwebtoken");
const User = require("../Models/UserModel");

// Verify JWT token
const requireSignIn = async (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if (!token) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};

// Check if user is a Teacher (role=1)
const isTeacher = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user || user.role !== 1) {
            return res.status(403).json({ success: false, message: "Teacher access required" });
        }
        next();
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

// Check if user is an Admin (role=2)
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user || user.role !== 2) {
            return res.status(403).json({ success: false, message: "Admin access required" });
        }
        next();
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = { requireSignIn, isTeacher, isAdmin };
