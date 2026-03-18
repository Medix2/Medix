const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directories exist
const dirs = ["uploads/photos", "uploads/nic"];
dirs.forEach((dir) => {
    const fullPath = path.join(__dirname, "..", dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }
});

// Photo upload config
const photoStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads/photos")),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `photo-${req.user?._id || Date.now()}-${Date.now()}${ext}`);
    },
});

// NIC upload config
const nicStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads/nic")),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `nic-${req.user?._id || Date.now()}-${Date.now()}${ext}`);
    },
});

const imageFilter = (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG, and WebP images are allowed"), false);
    }
};

const uploadPhoto = multer({ storage: photoStorage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadNic = multer({ storage: nicStorage, fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } });

module.exports = { uploadPhoto, uploadNic };
