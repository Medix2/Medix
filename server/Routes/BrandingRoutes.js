const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const {
    getBranding,
    updateBranding,
    uploadBrandingAsset,
    resetBranding
} = require("../Controllers/BrandingController");

const route = express.Router();

// Ensure branding upload directory exists
const brandingUploadDir = path.join(__dirname, '..', 'uploads', 'branding');
if (!fs.existsSync(brandingUploadDir)) {
    fs.mkdirSync(brandingUploadDir, { recursive: true });
}

// Multer configuration for branding assets
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, brandingUploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|gif|ico|svg|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed'));
    }
});

// Public route - Get branding (no auth required for public display)
route.get('/', getBranding);

// Admin routes - Protected
route.put('/update', requireSingIn, isAdmin, updateBranding);
route.post('/upload-asset', requireSingIn, isAdmin, upload.single('asset'), uploadBrandingAsset);
route.post('/reset', requireSingIn, isAdmin, resetBranding);

module.exports = route;
