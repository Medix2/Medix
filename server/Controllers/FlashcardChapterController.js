const FlashcardChapter = require("../Models/FlashcardChapterModel");
const slugify = require("slugify");

const createFlashcardChapter = async (req, res) => {
  try {
    const { name, subject } = req.body;
    if (!name || !subject) return res.status(400).json({ success: false, message: "Name and subject are required" });

    const chapter = await new FlashcardChapter({ name, slug: slugify(name), subject }).save();
    res.status(201).json({ success: true, message: "Flashcard chapter created", chapter });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error creating flashcard chapter" });
  }
};

const getAllFlashcardChapters = async (req, res) => {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    const chapters = await FlashcardChapter.find(filter).populate('subject', 'name');
    res.status(200).json({ success: true, chapters });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching flashcard chapters" });
  }
};

const updateFlashcardChapter = async (req, res) => {
  try {
    const { name, subject } = req.body;
    const chapter = await FlashcardChapter.findByIdAndUpdate(
      req.params.id,
      { name, slug: slugify(name), subject },
      { new: true }
    );
    res.status(200).json({ success: true, message: "Chapter updated", chapter });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating flashcard chapter" });
  }
};

const deleteFlashcardChapter = async (req, res) => {
  try {
    await FlashcardChapter.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Chapter deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting flashcard chapter" });
  }
};

module.exports = { createFlashcardChapter, getAllFlashcardChapters, updateFlashcardChapter, deleteFlashcardChapter };
