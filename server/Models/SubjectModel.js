const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  slug: {
    type: String,
    lowercase: true,
  },
  icon: {
    type: String,
    default: '📘',
  },
});
const Subject = mongoose.models.Subject || mongoose.model("Subject", subjectSchema);
module.exports = Subject;