const GuestSettings = require('../Models/GuestSettingsModel');

// Get guest settings (public)
const getGuestSettings = async (req, res) => {
    try {
        let settings = await GuestSettings.findOne();
        if (!settings) {
            settings = await GuestSettings.create({});
        }
        res.status(200).json({ success: true, settings });
    } catch (error) {
        console.error('Error fetching guest settings:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch guest settings' });
    }
};

// Update guest settings (admin only)
const updateGuestSettings = async (req, res) => {
    try {
        const { enabled, guestPermissions } = req.body;
        let settings = await GuestSettings.findOne();
        if (!settings) {
            settings = await GuestSettings.create({});
        }

        if (typeof enabled === 'boolean') settings.enabled = enabled;
        if (guestPermissions && typeof guestPermissions === 'object') {
            Object.keys(guestPermissions).forEach(key => {
                if (settings.guestPermissions[key] !== undefined) {
                    settings.guestPermissions[key] = guestPermissions[key];
                }
            });
        }

        await settings.save();
        res.status(200).json({ success: true, message: 'Guest settings updated', settings });
    } catch (error) {
        console.error('Error updating guest settings:', error);
        res.status(500).json({ success: false, message: 'Failed to update guest settings' });
    }
};

module.exports = { getGuestSettings, updateGuestSettings };

