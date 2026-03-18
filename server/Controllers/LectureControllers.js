const Lecture = require("../Models/LectureModel");
const Topic = require('../Models/TopicModel.js');

// Add Study Lecture 
const createLecture = async (req, res) => {
    try {
        const { title, description, subject, chapter, topic, vid_link } = req.body;

        if (!vid_link) {
            return res.status(400).json({ message: "YouTube video link is required." });
        }

        const newLecture = new Lecture({
            title,
            description,
            subject,
            chapter,
            topic,
            vid_link
        });

        const savedLecture = await newLecture.save();

        await Topic.findByIdAndUpdate(topic, { $push: { Lecture: savedLecture._id } });

        res.status(201).json({ message: "Study Lecture added successfully!", Lecture: savedLecture });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message, errors: error.errors });
        }
        res.status(500).json({ message: "Error adding study Lecture", error: error.message });
    }
};

// Update Study Lecture
const updateLecture = async (req, res) => {
    try {
        const { title, description, subject, chapter, topic, vid_link } = req.body;
        const lecture = await Lecture.findById(req.params.id);

        if (!lecture) {
            return res.status(404).json({ success: false, message: 'Lecture not found' });
        }

        lecture.title = title;
        lecture.description = description;
        lecture.subject = subject;
        lecture.chapter = chapter;
        lecture.topic = topic;
        lecture.vid_link = vid_link;

        if (!vid_link) {
            return res.status(400).json({ message: "YouTube video link is required." });
        }

        await lecture.save();
        res.status(200).json({ success: true, message: 'Lecture updated successfully', Lecture: lecture });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        res.status(500).json({ success: false, message: 'Error updating Lecture', error: error.message });
    }
};

const getAllLectures = async (req, res) => {
    try {
        const lectures = await Lecture.find().populate('subject chapter topic');
        res.status(200).json({ success: true, Lectures: lectures });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching Lectures', error: error.message });
    }
};

const getLectureById = async (req, res) => {
    try {
        const lecture = await Lecture.findById(req.params.id).populate("subject chapter topic");
        if (!lecture) return res.status(404).json({ message: "Study Lecture not found" });

        res.json(lecture);
    } catch (error) {
        res.status(500).json({ message: "Error fetching study Lecture", error: error.message });
    }
};

const deleteLecture = async (req, res) => {
    try {
        const lecture = await Lecture.findById(req.params.id);
        if (!lecture) {
            return res.status(404).json({ success: false, message: 'Lecture not found' });
        }

        await lecture.deleteOne();

        await Topic.findByIdAndUpdate(lecture.topic, { $pull: { Lecture: req.params.id } });

        res.status(200).json({ success: true, message: 'Lecture deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting Lecture', error: error.message });
    }
};

module.exports = {
    createLecture,
    getAllLectures,
    getLectureById,
    updateLecture,
    deleteLecture
};
