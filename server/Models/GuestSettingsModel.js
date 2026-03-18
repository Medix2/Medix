const mongoose = require('mongoose');

const guestSettingsSchema = new mongoose.Schema({
    enabled: {
        type: Boolean,
        default: true
    },
    guestPermissions: {
        viewTests: { type: Boolean, default: true },
        attemptTests: { type: Boolean, default: false },
        qBank: { type: Boolean, default: true },
        flashcards: { type: Boolean, default: true },
    }
}, { timestamps: true });

module.exports = mongoose.model('GuestSettings', guestSettingsSchema);

