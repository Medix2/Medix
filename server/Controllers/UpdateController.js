const Update = require('../Models/UpdateModel');

// Admin creates an update
const createUpdate = async (req, res) => {
    try {
        const { tag, heading, description, link } = req.body;
        if (!tag || !heading || !description) {
            return res.status(400).json({ success: false, message: 'Tag, heading, and description are required.' });
        }
        const update = await Update.create({ tag, heading, description, link: link || '', createdBy: req.user._id });
        return res.status(201).json({ success: true, update });
    } catch (error) {
        console.error('Error creating update:', error);
        return res.status(500).json({ success: false, message: 'Failed to create update.' });
    }
};

// Admin gets all updates
const getAllUpdates = async (req, res) => {
    try {
        const updates = await Update.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, updates });
    } catch (error) {
        console.error('Error fetching updates:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch updates.' });
    }
};

// Admin edits an update
const editUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const { tag, heading, description, link } = req.body;
        const update = await Update.findByIdAndUpdate(id, { tag, heading, description, link: link || '' }, { new: true });
        if (!update) return res.status(404).json({ success: false, message: 'Update not found.' });
        return res.status(200).json({ success: true, update });
    } catch (error) {
        console.error('Error editing update:', error);
        return res.status(500).json({ success: false, message: 'Failed to edit update.' });
    }
};

// Admin deletes an update
const deleteUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        await Update.findByIdAndDelete(id);
        return res.status(200).json({ success: true, message: 'Update deleted.' });
    } catch (error) {
        console.error('Error deleting update:', error);
        return res.status(500).json({ success: false, message: 'Failed to delete update.' });
    }
};

// Student gets updates (optionally filtered by tag)
const getUpdatesForStudent = async (req, res) => {
    try {
        const { tag } = req.query;
        const filter = tag && tag !== 'ALL' ? { tag } : {};
        const updates = await Update.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, updates });
    } catch (error) {
        console.error('Error fetching updates:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch updates.' });
    }
};

// Get the latest update timestamp (for sidebar bubble)
const getLatestUpdateTimestamp = async (req, res) => {
    try {
        const latest = await Update.findOne().sort({ createdAt: -1 }).select('createdAt');
        return res.status(200).json({ success: true, latestAt: latest?.createdAt || null });
    } catch (error) {
        return res.status(200).json({ success: true, latestAt: null });
    }
};

module.exports = { createUpdate, getAllUpdates, editUpdate, deleteUpdate, getUpdatesForStudent, getLatestUpdateTimestamp };
