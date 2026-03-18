const Branding = require("../Models/BrandingModel");
const path = require("path");
const fs = require("fs");

/**
 * Get current branding settings (Public)
 */
const getBranding = async (req, res) => {
    try {
        const branding = await Branding.getBranding();
        return res.status(200).json({
            success: true,
            branding
        });
    } catch (error) {
        console.error("Error fetching branding:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch branding settings",
            error: error.message
        });
    }
};

/**
 * Update branding settings (Admin only)
 */
const updateBranding = async (req, res) => {
    try {
        const { colors, fonts, siteName, siteTagline, bannerHeading, bannerQuote, bannerSubtext } = req.body;

        let branding = await Branding.getBranding();

        // Update colors if provided
        if (colors) {
            branding.colors = { ...branding.colors, ...colors };
        }

        // Update fonts if provided
        if (fonts) {
            branding.fonts = { ...branding.fonts, ...fonts };
        }

        // Update site info if provided
        if (siteName !== undefined) branding.siteName = siteName;
        if (siteTagline !== undefined) branding.siteTagline = siteTagline;

        // Update banner text if provided
        if (bannerHeading !== undefined) branding.bannerHeading = bannerHeading;
        if (bannerQuote !== undefined) branding.bannerQuote = bannerQuote;
        if (bannerSubtext !== undefined) branding.bannerSubtext = bannerSubtext;

        await branding.save();


        return res.status(200).json({
            success: true,
            message: "Branding updated successfully",
            branding
        });
    } catch (error) {
        console.error("Error updating branding:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to update branding",
            error: error.message
        });
    }
};

/**
 * Upload branding asset (logo, favicon, banner)
 */
const uploadBrandingAsset = async (req, res) => {
    try {
        const { assetType } = req.body; // 'logo', 'favicon', 'bannerImage'

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded"
            });
        }

        if (!['logo', 'favicon', 'bannerImage'].includes(assetType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid asset type. Must be 'logo', 'favicon', or 'bannerImage'"
            });
        }

        const branding = await Branding.getBranding();

        // Delete old file if exists
        if (branding[assetType]) {
            const oldPath = path.join(__dirname, '..', branding[assetType]);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        // Save new file path
        branding[assetType] = `/uploads/branding/${req.file.filename}`;
        await branding.save();

        return res.status(200).json({
            success: true,
            message: `${assetType} uploaded successfully`,
            path: branding[assetType],
            branding
        });
    } catch (error) {
        console.error("Error uploading branding asset:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to upload asset",
            error: error.message
        });
    }
};

/**
 * Reset branding to defaults
 */
const resetBranding = async (req, res) => {
    try {
        await Branding.deleteMany({});
        const branding = await Branding.getBranding(); // Creates fresh with defaults

        return res.status(200).json({
            success: true,
            message: "Branding reset to defaults",
            branding
        });
    } catch (error) {
        console.error("Error resetting branding:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to reset branding",
            error: error.message
        });
    }
};

module.exports = {
    getBranding,
    updateBranding,
    uploadBrandingAsset,
    resetBranding
};
