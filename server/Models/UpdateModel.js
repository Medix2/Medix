const mongoose = require('mongoose');

const updateSchema = new mongoose.Schema({
    tag: {
        type: String,
        enum: ['MDCAT', 'NUMS', 'ARMY', 'OTHERS'],
        required: true,
    },
    heading: { type: String, required: true },
    description: { type: String, required: true },
    link: { type: String, default: '' },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
    },
}, { timestamps: true });

module.exports = mongoose.model('Update', updateSchema);
