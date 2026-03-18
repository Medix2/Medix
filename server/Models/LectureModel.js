const mongoose = require("mongoose");

const LectureSchema = new mongoose.Schema({
  title: { type: String, required: true }, 
  description: { type: String, required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  chapter: { type: mongoose.Schema.Types.ObjectId, ref: "Chapter", required: true },
  topic: { type: mongoose.Schema.Types.ObjectId, ref: "Topic", required: true },
  vid_link: { type: String, required: true }, 
  created_at: { type: Date, default: Date.now },
});


 const Lecture = mongoose.model("Lecture", LectureSchema);

 module.exports = Lecture
