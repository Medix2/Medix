const FlashcardSubject = require("../Models/FlashcardSubjectModel");
const slugify = require("slugify");

const createFlashcardSubject = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Name is required" });

    const existing = await FlashcardSubject.findOne({ name });
    if (existing) return res.status(200).json({ success: false, message: "Subject already exists" });

    const subject = await new FlashcardSubject({ name, slug: slugify(name) }).save();
    res.status(201).json({ success: true, message: "Flashcard subject created", subject });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error creating flashcard subject" });
  }
};

const getAllFlashcardSubjects = async (req, res) => {
  try {
    const subjects = await FlashcardSubject.find();
    res.status(200).json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching flashcard subjects" });
  }
};

const updateFlashcardSubject = async (req, res) => {
  try {
    const { name } = req.body;
    const subject = await FlashcardSubject.findByIdAndUpdate(
      req.params.id,
      { name, slug: slugify(name) },
      { new: true }
    );
    res.status(200).json({ success: true, message: "Subject updated", subject });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating flashcard subject" });
  }
};

const deleteFlashcardSubject = async (req, res) => {
  try {
    await FlashcardSubject.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Subject deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting flashcard subject" });
  }
};

module.exports = { createFlashcardSubject, getAllFlashcardSubjects, updateFlashcardSubject, deleteFlashcardSubject };
