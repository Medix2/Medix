const FlashcardCategory = require('../Models/FlashcardCategoryModel');
const slugify = require('slugify');

// Create
const createFlashcardCategory = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

        const existing = await FlashcardCategory.findOne({ name });
        if (existing) return res.status(200).json({ success: false, message: 'Category already exists' });

        const category = await new FlashcardCategory({
            name,
            slug: slugify(name),
        }).save();

        res.status(201).json({ success: true, message: 'Flashcard category created', category });
    } catch (error) {
        console.error('Error creating flashcard category:', error);
        res.status(500).json({ success: false, message: 'Error creating flashcard category' });
    }
};

// Get all
const getAllFlashcardCategories = async (req, res) => {
    try {
        const categories = await FlashcardCategory.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, categories });
    } catch (error) {
        console.error('Error fetching flashcard categories:', error);
        res.status(500).json({ success: false, message: 'Error fetching flashcard categories' });
    }
};

// Update
const updateFlashcardCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const updateData = {};
        if (name !== undefined) {
            updateData.name = name;
            updateData.slug = slugify(name);
        }

        const category = await FlashcardCategory.findByIdAndUpdate(id, updateData, { new: true });
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

        res.status(200).json({ success: true, message: 'Flashcard category updated', category });
    } catch (error) {
        console.error('Error updating flashcard category:', error);
        res.status(500).json({ success: false, message: 'Error updating flashcard category' });
    }
};

// Delete
const deleteFlashcardCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await FlashcardCategory.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: 'Flashcard category deleted' });
    } catch (error) {
        console.error('Error deleting flashcard category:', error);
        res.status(500).json({ success: false, message: 'Error deleting flashcard category' });
    }
};

module.exports = { createFlashcardCategory, getAllFlashcardCategories, updateFlashcardCategory, deleteFlashcardCategory };
