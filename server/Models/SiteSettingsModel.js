const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: 'We are currently under maintenance. Please check back later.' },
    // Social Links
    whatsappNumber: { type: String, default: '' },
    whatsappChannelLink: { type: String, default: '' },
    instagramLink: { type: String, default: '' },
    youtubeLink: { type: String, default: '' },
}, { timestamps: true });

// Singleton pattern — only one settings document
siteSettingsSchema.statics.getSettings = async function () {
    let settings = await this.findOne();
    if (!settings) {
        settings = await this.create({});
    }
    return settings;
};

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
