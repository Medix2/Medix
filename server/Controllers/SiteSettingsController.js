const SiteSettings = require('../Models/SiteSettingsModel');

// Get current settings (public)
exports.getSettings = async (req, res) => {
    try {
        const settings = await SiteSettings.getSettings();
        res.status(200).json({ success: true, settings });
    } catch (error) {
        console.error('Error fetching site settings:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch settings' });
    }
};

// Update settings (admin only)
exports.updateSettings = async (req, res) => {
    try {
        const { maintenanceMode, maintenanceMessage, whatsappNumber, whatsappChannelLink, instagramLink, youtubeLink } = req.body;
        const settings = await SiteSettings.getSettings();

        if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
        if (maintenanceMessage !== undefined) settings.maintenanceMessage = maintenanceMessage;
        if (whatsappNumber !== undefined) settings.whatsappNumber = whatsappNumber;
        if (whatsappChannelLink !== undefined) settings.whatsappChannelLink = whatsappChannelLink;
        if (instagramLink !== undefined) settings.instagramLink = instagramLink;
        if (youtubeLink !== undefined) settings.youtubeLink = youtubeLink;

        await settings.save();
        res.status(200).json({ success: true, message: 'Settings updated', settings });
    } catch (error) {
        console.error('Error updating site settings:', error);
        res.status(500).json({ success: false, message: 'Failed to update settings' });
    }
};
