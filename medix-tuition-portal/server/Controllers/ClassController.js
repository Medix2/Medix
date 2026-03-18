const Class = require("../Models/ClassModel");
const Subject = require("../Models/SubjectModel");

// Create class
const createClass = async (req, res) => {
    try {
        const { name, description, icon, order } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: "Class name is required" });
        }

        const existing = await Class.findOne({ name: { $regex: `^${name}$`, $options: "i" } });
        if (existing) {
            return res.status(400).json({ success: false, message: "Class already exists" });
        }

        const classDoc = await Class.create({ name, description: description || "", icon: icon || "🏫", order: order || 0 });
        res.status(201).json({ success: true, message: "Class created", class: classDoc });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error creating class", error: error.message });
    }
};

// Get all classes (with subject count)
const getAllClasses = async (req, res) => {
    try {
        const classes = await Class.find({}).sort({ order: 1, name: 1 });

        // Attach subject count
        const classesWithCounts = await Promise.all(
            classes.map(async (c) => {
                const subjectCount = await Subject.countDocuments({ classId: c._id });
                return { ...c.toObject(), subjectCount };
            })
        );

        res.status(200).json({ success: true, classes: classesWithCounts });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching classes", error: error.message });
    }
};

// Get single class with its subjects
const getClassById = async (req, res) => {
    try {
        const classDoc = await Class.findById(req.params.id);
        if (!classDoc) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        const subjects = await Subject.find({ classId: classDoc._id }).sort({ order: 1, name: 1 });
        res.status(200).json({ success: true, class: classDoc, subjects });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching class", error: error.message });
    }
};

// Update class
const updateClass = async (req, res) => {
    try {
        const { name, description, icon, order } = req.body;
        const classDoc = await Class.findByIdAndUpdate(
            req.params.id,
            { name, description, icon, order },
            { new: true, runValidators: true }
        );

        if (!classDoc) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        res.status(200).json({ success: true, message: "Class updated", class: classDoc });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating class", error: error.message });
    }
};

// Delete class (and all its subjects)
const deleteClass = async (req, res) => {
    try {
        const classDoc = await Class.findByIdAndDelete(req.params.id);
        if (!classDoc) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        // Cascade delete subjects under this class
        await Subject.deleteMany({ classId: req.params.id });

        res.status(200).json({ success: true, message: "Class and its subjects deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting class", error: error.message });
    }
};

module.exports = { createClass, getAllClasses, getClassById, updateClass, deleteClass };
