const User = require("../Models/UserModel");
const TeacherProfile = require("../Models/TeacherProfileModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register
const registerController = async (req, res) => {
    try {
        const { name, email, phone, password, role, city, gender } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "Email already registered" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Handle profile photo from multer
        let photoPath = "";
        if (req.file) {
            photoPath = `/uploads/photos/${req.file.filename}`;
        }

        const user = await User.create({
            name,
            email,
            phone,
            password: hashedPassword,
            role: role || 0,
            gender: gender || "male",
            city: city || "",
            photo: photoPath,
            isApproved: Number(role) === 1 ? false : true,
        });

        if (Number(role) === 1) {
            await TeacherProfile.create({ userId: user._id });
        }

        res.status(201).json({
            success: true,
            message: Number(role) === 1
                ? "Registration successful! Your account is pending admin approval."
                : "Registration successful!",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ success: false, message: "Error registering user", error: error.message });
    }
};

// Login
const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.role === 1 && !user.isApproved) {
            return res.status(403).json({ success: false, message: "Your teacher account is pending approval" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid credentials" });
        }

        const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                gender: user.gender,
                city: user.city,
                photo: user.photo,
                nicStatus: user.nicStatus,
                profileVisibility: user.profileVisibility,
            },
            token,
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Error logging in", error: error.message });
    }
};

// Verify auth for each role
const userAuthController = (req, res) => {
    res.status(200).json({ ok: true });
};

const teacherAuthController = (req, res) => {
    res.status(200).json({ ok: true });
};

const adminAuthController = (req, res) => {
    res.status(200).json({ ok: true });
};

// Get user profile
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error", error: error.message });
    }
};

// Update user profile
const updateProfileController = async (req, res) => {
    try {
        const { name, phone, city, email, gender, currentPassword, newPassword } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (city !== undefined) updateData.city = city;
        if (email) updateData.email = email;
        if (gender) updateData.gender = gender;
        if (req.body.profileVisibility) updateData.profileVisibility = req.body.profileVisibility;

        // Password change
        if (currentPassword && newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
            }
            const user = await User.findById(req.user._id);
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ success: false, message: "Current password is incorrect" });
            }
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(newPassword, salt);
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true }
        ).select("-password");

        res.status(200).json({ success: true, message: "Profile updated", user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating profile", error: error.message });
    }
};

// Upload profile photo
const uploadPhotoController = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const photoPath = `/uploads/photos/${req.file.filename}`;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { photo: photoPath },
            { new: true }
        ).select("-password");

        res.status(200).json({ success: true, message: "Photo uploaded", user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error uploading photo", error: error.message });
    }
};

// Upload NIC
const uploadNicController = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const nicPath = `/uploads/nic/${req.file.filename}`;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { nicImage: nicPath, nicStatus: "pending", nicRejectReason: "" },
            { new: true }
        ).select("-password");

        res.status(200).json({ success: true, message: "NIC uploaded and submitted for review", user });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error uploading NIC", error: error.message });
    }
};

module.exports = {
    registerController,
    loginController,
    userAuthController,
    teacherAuthController,
    adminAuthController,
    getUserProfile,
    updateProfileController,
    uploadPhotoController,
    uploadNicController,
};
