const mongoose = require("mongoose");

const flashcardTopicSchema = new mongoose.Schema({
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
  chapter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FlashcardChapter",
    required: true,
  },
});

module.exports = mongoose.model("FlashcardTopic", flashcardTopicSchema);
