const mongoose = require("mongoose");
const slugify = require("slugify");

const subjectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    slug: {
        type: String,
    },
    classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        required: true,
    },
    description: {
        type: String,
        default: "",
    },
    icon: {
        type: String,
        default: "📚",
    },
    order: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

// Unique subject name per class
subjectSchema.index({ name: 1, classId: 1 }, { unique: true });

subjectSchema.pre("save", function (next) {
    this.slug = slugify(this.name, { lower: true });
    next();
});

module.exports = mongoose.model("Subject", subjectSchema);
