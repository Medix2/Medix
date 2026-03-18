const mongoose = require("mongoose");

const brandingSchema = new mongoose.Schema({
    // Colors
    colors: {
        primary: { type: String, default: "#004e40" },
        primaryLight: { type: String, default: "#064e3b" },
        accent: { type: String, default: "#f59e0b" },
        activeRed: { type: String, default: "#ff0000" },
        background: { type: String, default: "#edf6ee" },
        cardBackground: { type: String, default: "#ffffff" },
        textHeading: { type: String, default: "#0f172a" },
        textBody: { type: String, default: "#334155" },
        textMuted: { type: String, default: "#64748b" },
        borderColor: { type: String, default: "#e5e7eb" }
    },
    // Typography
    fonts: {
        heading: { type: String, default: "Outfit" },
        body: { type: String, default: "Inter" }
    },
    // Branding Assets
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    bannerImage: { type: String, default: "" },
    // Banner Text Content (Fully Editable)
    bannerHeading: { type: String, default: "Welcome Back, Future Doctor!" },
    bannerQuote: { type: String, default: "The future belongs to those who believe in the beauty of their dreams." },
    bannerSubtext: { type: String, default: "Your journey starts here." },
    // Site Info
    siteName: { type: String, default: "Medix Prep Point" },
    siteTagline: { type: String, default: "Your Path to Medical Excellence" }
}, { timestamps: true });


// Ensure only one branding document exists (singleton pattern)
brandingSchema.statics.getBranding = async function () {
    let branding = await this.findOne();
    if (!branding) {
        branding = await this.create({});
    }
    return branding;
};

module.exports = mongoose.model("Branding", brandingSchema);
