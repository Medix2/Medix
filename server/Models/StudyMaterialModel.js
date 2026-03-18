const mongoose = require("mongoose");

const studyMaterialSchema = new mongoose.Schema({
  title: { type: String, required: true }, 
  description: { type: String, required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  chapter: { type: mongoose.Schema.Types.ObjectId, ref: "Chapter", required: true },
  topic: { type: mongoose.Schema.Types.ObjectId, ref: "Topic", required: true },
  file_url: { type: String }, 
  pdf_link: { type: String },
  created_at: { type: Date, default: Date.now },
});

// Custom validation to ensure that either 'file_url' or 'pdf_link' is provided.
studyMaterialSchema.pre('validate', function(next) {
  if (!this.file_url && !this.pdf_link) {
    this.invalidate('file_or_pdf_link', 'Either a PDF file upload or a Google Drive PDF link is required.', 'required');
  }
  next(); 
});

 const StudyMaterial = mongoose.model("StudyMaterial", studyMaterialSchema);

 module.exports = StudyMaterial
