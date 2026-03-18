const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    duration: {
        type: Number,
        required: true,
    },
    durationUnit: {
        type: String,
        enum: ['days', 'months', 'years'], // Added 'years' for consistency with controller
        required: true,
    },
    categories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
    }],
    testSessions: [{ // Add test sessions
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TestSession',
    }],
    flashcardCategories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FlashcardCategory',
    }],
    price: {
        type: Number,
        required: true,
    },
    originalPrice: {
        type: Number,
        default: 0,
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
    show: {
        type: Boolean,
        default: true,
    },
    description: {
        type: String,
    },
    image: { // New field for subscription image
        type: String, // Store the path or URL of the image
    },
    tag: {
        type: String, // e.g. "Most Popular", "Best Value", etc.
        default: '',
    },
    tags: [{
        type: String,
        enum: ['MDCAT', 'NUMS', 'ARMY', 'OTHERS'],
    }],
    slotsUsed: {
        type: Number,
        default: 0,
    },
    slotsTotal: {
        type: Number,
        default: 0,
    },
    showGuest: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);