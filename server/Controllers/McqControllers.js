// const MCQ = require('../Models/McqModel.js');
// const Subject = require('../Models/SubjectModel.js');
// const Chapter = require('../Models/ChapterModel.js');
// const Topic = require('../Models/TopicModel.js');

// // ✅ Add an MCQ
//  const addMCQ = async (req, res) => {
//     try {
//         const { subject, chapter, topic, questionText, options, answer, explanation} = req.body;

//         // Check if Subject, Chapter, and Topic exist
//         const subjectExists = await Subject.findById(subject);
//         const chapterExists = await Chapter.findById(chapter);
//         const topicExists = await Topic.findById(topic);

//         if (!subjectExists || !chapterExists || !topicExists) {
//             return res.status(404).json({ message: 'Invalid Subject, Chapter, or Topic' });
//         }

//         const newMCQ = new MCQ({ subject, chapter, topic, questionText, options, answer, explanation });
//         const savedMCQ = await newMCQ.save();

//           // Update the topic with the new MCQ ID
//           await Topic.findByIdAndUpdate(topic, { $push: { mcqs: savedMCQ._id } });
//         res.status(201).json(savedMCQ);
//     } catch (error) {
//         res.status(400).json({ message: error.message });
//     }
// };

// // ✅ Get all MCQs (Populating Subject, Chapter, and Topic)
//  const getAllMCQs = async (req, res) => {
//     try {
//         const mcqs = await MCQ.find()
//             .populate('subject', 'name')
//             .populate('chapter', 'name')
//             .populate('topic', 'name');
//         res.status(200).json(mcqs);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// // ✅ Get MCQ by ID (Populating Subject, Chapter, and Topic)
//  const getMCQById = async (req, res) => {
//     try {
//         const mcq = await MCQ.findById(req.params.id)
//             .populate('subject', 'name')
//             .populate('chapter', 'name')
//             .populate('topic', 'name');

//         if (!mcq) return res.status(404).json({ message: 'MCQ not found' });
//         res.status(200).json({
//             success: true,
//             message: "mcq details",
//             mcq,
//         });
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// // ✅ Update an MCQ
//  const updateMCQ = async (req, res) => {
//     try {
//         const updatedMCQ = await MCQ.findByIdAndUpdate(req.params.id, req.body, { new: true });
//         if (!updatedMCQ) return res.status(404).json({ message: 'MCQ not found' });
//         res.status(200).json(updatedMCQ);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// // ✅ Delete an MCQ 
// const deleteMCQ = async (req, res) => {
//     try {
//         const deletedMCQ = await MCQ.findByIdAndDelete(req.params.id);
//         if (!deletedMCQ) return res.status(404).json({ message: 'MCQ not found' });

//         await Topic.findByIdAndUpdate(deletedMCQ.topic, { $pull: { mcqs: req.params.id } });

//         res.status(200).json({ message: 'MCQ deleted successfully' });
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// // ✅ Delete multiple MCQs
// const deleteMultipleMCQs = async (req, res) => {
//     try {
//       const { ids } = req.body; 

//       if (!ids || !Array.isArray(ids) || ids.length === 0) {
//         return res.status(400).json({ message: 'Please provide an array of MCQ IDs to delete.' });
//       }

//       const mcqsToDelete = await MCQ.find({ _id: { $in: ids } });

//       if (mcqsToDelete.length === 0) {
//         return res.status(404).json({ message: 'No MCQs found with the provided IDs.' });
//       }

//       // Delete the MCQs
//       const deleteResult = await MCQ.deleteMany({ _id: { $in: ids } });

//       // Update the 'mcqs' array in the corresponding Topic documents
//       for (const mcq of mcqsToDelete) {
//         await Topic.findByIdAndUpdate(mcq.topic, { $pull: { mcqs: mcq._id } });
//       }

//       if (deleteResult.deletedCount > 0) {
//         res.status(200).json({ message: `${deleteResult.deletedCount} MCQs deleted successfully.` });
//       } else {

//         res.status(404).json({ message: 'No MCQs found with the provided IDs for deletion.' });
//       }
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
//   };


// module.exports = {
//     addMCQ,
//     getAllMCQs,
//     getMCQById,
//     updateMCQ,
//     deleteMCQ,
//     deleteMultipleMCQs
// }


const MCQ = require('../Models/McqModel.js');
const Subject = require('../Models/SubjectModel.js');
const Chapter = require('../Models/ChapterModel.js');
const Topic = require('../Models/TopicModel.js');
const cache = require('../Utils/cache');

// ✅ Add an MCQ
const addMCQ = async (req, res) => {
    try {
        const { subject, chapter, topic, questionText, questionImage, options, answer, explanation, explanationImage } = req.body;

        // Check if Subject, Chapter, and Topic exist
        const subjectExists = await Subject.findById(subject);
        const chapterExists = await Chapter.findById(chapter);
        const topicExists = await Topic.findById(topic);

        if (!subjectExists || !chapterExists || !topicExists) {
            return res.status(404).json({ message: 'Invalid Subject, Chapter, or Topic' });
        }

        const newMCQ = new MCQ({
            subject,
            chapter,
            topic,
            questionText,
            questionImage,
            options,
            answer,
            explanation,
            explanationImage
        });
        const savedMCQ = await newMCQ.save();

        // Update the topic with the new MCQ ID
        await Topic.findByIdAndUpdate(topic, { $push: { mcqs: savedMCQ._id } });

        // Invalidate MCQ cache
        await cache.invalidateMCQCache();

        res.status(201).json(savedMCQ);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// ✅ Get all MCQs with pagination and filtering (with caching)
const getAllMCQs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 100,
            search = '',
            subject = '',
            chapter = '',
            topic = '',
            category = '',
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Check cache first
        const cacheKey = cache.generateMCQKey({ page, limit, search, subject, chapter, topic, category, sortBy, sortOrder });
        const cached = await cache.get(cacheKey);
        if (cached) {
            return res.status(200).json(cached);
        }

        // Build filter object
        const filter = {};

        if (search) {
            filter.$or = [
                { questionText: { $regex: search, $options: 'i' } },
                { explanation: { $regex: search, $options: 'i' } }
            ];
        }

        if (subject) filter.subject = subject;
        if (chapter) filter.chapter = chapter;
        if (topic) filter.topic = topic;

        // Category filter requires lookup
        if (category) {
            try {
                const Category = require('../Models/CategoryModel');
                const categoryDoc = await Category.findById(category);
                if (categoryDoc) {
                    if (categoryDoc.subjects.length > 0) {
                        filter.subject = { $in: categoryDoc.subjects };
                    }
                    if (categoryDoc.chapters.length > 0) {
                        filter.chapter = { $in: categoryDoc.chapters };
                    }
                    if (categoryDoc.topics.length > 0) {
                        filter.topic = { $in: categoryDoc.topics };
                    }
                }
            } catch (categoryError) {
                console.error('Category filter error:', categoryError);
            }
        }

        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const sortObj = {};
        sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Execute paginated query with total count
        const [mcqs, total] = await Promise.all([
            MCQ.find(filter)
                .populate('subject', 'name')
                .populate('chapter', 'name')
                .populate('topic', 'name')
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            MCQ.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            total,
            page: pageNum,
            totalPages,
            data: mcqs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ✅ Get MCQ by ID (Populating Subject, Chapter, and Topic) with caching
const getMCQById = async (req, res) => {
    try {
        const mcqId = req.params.id;

        // Check cache first
        const cacheKey = cache.generateSingleMCQKey(mcqId);
        const cached = await cache.get(cacheKey);
        if (cached) {
            return res.status(200).json(cached);
        }

        const mcq = await MCQ.findById(mcqId)
            .populate('subject', 'name')
            .populate('chapter', 'name')
            .populate('topic', 'name')
            .lean();

        if (!mcq) return res.status(404).json({ message: 'MCQ not found' });

        const response = {
            success: true,
            message: "mcq details",
            mcq,
        };

        // Cache single MCQ for 10 minutes
        await cache.set(cacheKey, response, 600);

        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ NEW: Get multiple MCQs by IDs (optimized for bulk fetch)
const getMCQsByIds = async (req, res) => {
    try {
        const { ids } = req.body;
        const {
            page = 1,
            limit = 1000, // Higher limit for bulk operations
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({
                success: false,
                message: 'IDs array is required'
            });
        }

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const sortObj = {};
        sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const filter = { _id: { $in: ids } };

        const [mcqs, total] = await Promise.all([
            MCQ.find(filter)
                .populate('subject', 'name')
                .populate('chapter', 'name')
                .populate('topic', 'name')
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            MCQ.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            total,
            page: pageNum,
            totalPages,
            data: mcqs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ✅ NEW: Get MCQs by Topic with pagination
const getMCQsByTopic = async (req, res) => {
    try {
        const { topicId } = req.params;
        const {
            page = 1,
            limit = 100,
            search = '',
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const filter = { topic: topicId };

        if (search) {
            filter.$or = [
                { questionText: { $regex: search, $options: 'i' } },
                { explanation: { $regex: search, $options: 'i' } }
            ];
        }

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const sortObj = {};
        sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const [mcqs, total] = await Promise.all([
            MCQ.find(filter)
                .populate('subject', 'name')
                .populate('chapter', 'name')
                .populate('topic', 'name')
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            MCQ.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            total,
            page: pageNum,
            totalPages,
            data: mcqs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ✅ Update an MCQ
const updateMCQ = async (req, res) => {
    try {
        const mcqId = req.params.id;
        const updatedMCQ = await MCQ.findByIdAndUpdate(mcqId, req.body, { new: true });
        if (!updatedMCQ) return res.status(404).json({ message: 'MCQ not found' });

        // Invalidate cache for this specific MCQ and all lists
        await cache.invalidateMCQCache(mcqId);

        res.status(200).json(updatedMCQ);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Delete an MCQ
const deleteMCQ = async (req, res) => {
    try {
        const mcqId = req.params.id;
        const deletedMCQ = await MCQ.findByIdAndDelete(mcqId);
        if (!deletedMCQ) return res.status(404).json({ message: 'MCQ not found' });

        await Topic.findByIdAndUpdate(deletedMCQ.topic, { $pull: { mcqs: mcqId } });

        // Invalidate cache for this specific MCQ and all lists
        await cache.invalidateMCQCache(mcqId);

        res.status(200).json({ message: 'MCQ deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Delete multiple MCQs
const deleteMultipleMCQs = async (req, res) => {
    try {
        const { ids } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ message: 'Please provide an array of MCQ IDs to delete.' });
        }

        const mcqsToDelete = await MCQ.find({ _id: { $in: ids } });

        if (mcqsToDelete.length === 0) {
            return res.status(404).json({ message: 'No MCQs found with the provided IDs.' });
        }

        // Delete the MCQs
        const deleteResult = await MCQ.deleteMany({ _id: { $in: ids } });

        // Update the 'mcqs' array in the corresponding Topic documents
        for (const mcq of mcqsToDelete) {
            await Topic.findByIdAndUpdate(mcq.topic, { $pull: { mcqs: mcq._id } });
        }

        if (deleteResult.deletedCount > 0) {
            res.status(200).json({ message: `${deleteResult.deletedCount} MCQs deleted successfully.` });
        } else {
            res.status(404).json({ message: 'No MCQs found with the provided IDs for deletion.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// ✅ Get MCQ counts per chapter filtered by difficulty
const getChapterMcqCountsByDifficulty = async (req, res) => {
    try {
        const { chapterIds, difficulty } = req.body;

        if (!chapterIds || !Array.isArray(chapterIds) || chapterIds.length === 0) {
            return res.status(400).json({ success: false, message: 'chapterIds array is required' });
        }
        if (!difficulty || !['easy', 'medium', 'hard'].includes(difficulty)) {
            return res.status(400).json({ success: false, message: 'Valid difficulty (easy/medium/hard) is required' });
        }

        const mongoose = require('mongoose');
        const objectIds = chapterIds.map(id => new mongoose.Types.ObjectId(id));

        const counts = await MCQ.aggregate([
            { $match: { chapter: { $in: objectIds }, difficulty: difficulty } },
            { $group: { _id: '$chapter', count: { $sum: 1 } } }
        ]);

        // Build a map: chapterId -> count
        const result = {};
        chapterIds.forEach(id => { result[id] = 0; });
        counts.forEach(item => { result[item._id.toString()] = item.count; });

        res.status(200).json({ success: true, counts: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


module.exports = {
    addMCQ,
    getAllMCQs,
    getMCQById,
    getMCQsByIds,
    getMCQsByTopic,
    updateMCQ,
    deleteMCQ,
    deleteMultipleMCQs,
    getChapterMcqCountsByDifficulty
};