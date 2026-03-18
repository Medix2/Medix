const mongoose = require("mongoose");
const slugify = require("slugify");

const classSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    slug: {
        type: String,
        unique: true,
    },
    description: {
        type: String,
        default: "",
    },
    icon: {
        type: String,
        default: "🏫",
    },
    order: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

classSchema.pre("save", function (next) {
    this.slug = slugify(this.name, { lower: true });
    next();
});

module.exports = mongoose.model("Class", classSchema);
