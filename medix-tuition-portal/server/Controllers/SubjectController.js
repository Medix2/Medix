const Subject = require("../Models/SubjectModel");
const Class = require("../Models/ClassModel");

// Create subject (under a class)
const createSubject = async (req, res) => {
    try {
        const { name, classId, description, icon, order } = req.body;
        if (!name || !classId) {
            return res.status(400).json({ success: false, message: "Subject name and class are required" });
        }

        // Verify class exists
        const classDoc = await Class.findById(classId);
        if (!classDoc) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        // Check duplicate within same class
        const existing = await Subject.findOne({
            name: { $regex: `^${name}$`, $options: "i" },
            classId,
        });
        if (existing) {
            return res.status(400).json({ success: false, message: "Subject already exists in this class" });
        }

        const subject = await Subject.create({
            name,
            classId,
            description: description || "",
            icon: icon || "📚",
            order: order || 0,
        });

        res.status(201).json({ success: true, message: "Subject created", subject });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error creating subject", error: error.message });
    }
};

// Get all subjects (optionally filter by classId)
const getAllSubjects = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.classId = req.query.classId;

        const subjects = await Subject.find(filter)
            .populate("classId", "name icon")
            .sort({ order: 1, name: 1 });

        res.status(200).json({ success: true, subjects });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching subjects", error: error.message });
    }
};

// Update subject
const updateSubject = async (req, res) => {
    try {
        const { name, description, icon, classId, order } = req.body;
        const subject = await Subject.findByIdAndUpdate(
            req.params.id,
            { name, description, icon, classId, order },
            { new: true, runValidators: true }
        );

        if (!subject) {
            return res.status(404).json({ success: false, message: "Subject not found" });
        }

        res.status(200).json({ success: true, message: "Subject updated", subject });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating subject", error: error.message });
    }
};

// Delete subject
const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findByIdAndDelete(req.params.id);
        if (!subject) {
            return res.status(404).json({ success: false, message: "Subject not found" });
        }
        res.status(200).json({ success: true, message: "Subject deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting subject", error: error.message });
    }
};

module.exports = { createSubject, getAllSubjects, updateSubject, deleteSubject };
