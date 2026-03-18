const mongoose = require("mongoose");

const flashcardChapterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    lowercase: true,
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FlashcardSubject",
    required: true,
  },
});

module.exports = mongoose.model("FlashcardChapter", flashcardChapterSchema);
