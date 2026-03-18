const FlashcardTopic = require("../Models/FlashcardTopicModel");
const slugify = require("slugify");

const createFlashcardTopic = async (req, res) => {
  try {
    const { name, subject, chapter } = req.body;
    if (!name || !subject || !chapter) return res.status(400).json({ success: false, message: "Name, subject, and chapter are required" });

    const topic = await new FlashcardTopic({ name, slug: slugify(name), subject, chapter }).save();
    res.status(201).json({ success: true, message: "Flashcard topic created", topic });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error creating flashcard topic" });
  }
};

const getAllFlashcardTopics = async (req, res) => {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.chapter) filter.chapter = req.query.chapter;
    const topics = await FlashcardTopic.find(filter).populate('subject', 'name').populate('chapter', 'name');
    res.status(200).json({ success: true, topics });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching flashcard topics" });
  }
};

const updateFlashcardTopic = async (req, res) => {
  try {
    const { name, subject, chapter } = req.body;
    const topic = await FlashcardTopic.findByIdAndUpdate(
      req.params.id,
      { name, slug: slugify(name), subject, chapter },
      { new: true }
    );
    res.status(200).json({ success: true, message: "Topic updated", topic });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating flashcard topic" });
  }
};

const deleteFlashcardTopic = async (req, res) => {
  try {
    await FlashcardTopic.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Topic deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting flashcard topic" });
  }
};

module.exports = { createFlashcardTopic, getAllFlashcardTopics, updateFlashcardTopic, deleteFlashcardTopic };
