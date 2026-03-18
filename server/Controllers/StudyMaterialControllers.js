// const StudyMaterial = require("../Models/StudyMaterialModel");
// const Topic = require('../Models/TopicModel.js');

// // Add Study Material (Upload PDF)
// const createStudyMaterial = async (req, res) => {
//     try {
//         const { title, description, subject, chapter, topic } = req.body; 
//         const file_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

//         if (!file_url) return res.status(400).json({ message: "PDF file is required" });

//         const studyMaterial = new StudyMaterial({ title, description, subject, chapter, topic, file_url });
//         const savedStudyMaterial = await studyMaterial.save();

//         await Topic.findByIdAndUpdate(topic, { $push: { studyMaterial: savedStudyMaterial._id } });

//         res.status(201).json({ message: "Study Material added successfully!", studyMaterial });
//     } catch (error) {
//         res.status(500).json({ message: "Error adding study material", error });
//     }
// };

// // Update Study Material
// const updateMaterial = async (req, res) => {
//     try {
//         const { title, description, subject, chapter, topic } = req.body;
//         const material = await StudyMaterial.findById(req.params.id);
//         if (!material) {
//             return res.status(404).json({ success: false, message: 'Material not found' });
//         }

//         material.title = title;
//         material.description = description;
//         material.subject = subject;
//         material.chapter = chapter;
//         material.topic = topic;

//         if (req.file) {
//             material.file_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
//         }

//         await material.save();
//         res.status(200).json({ success: true, message: 'Material updated successfully', material });
//     } catch (error) {
//         res.status(500).json({ success: false, message: 'Error updating material', error });
//     }
// };

// const getAllStudyMaterials = async (req, res) => {
//     try {
//         const materials = await StudyMaterial.find().populate('subject chapter topic');
//         res.status(200).json({ success: true, materials });
//     } catch (error) {
//         res.status(500).json({ success: false, message: 'Error fetching materials', error });
//     }
// };

// const getMaterialById = async (req, res) => {
//     try {
//         const material = await StudyMaterial.findById(req.params.id).populate("subject chapter topic");
//         if (!material) return res.status(404).json({ message: "Study Material not found" });

//         res.json(material);
//     } catch (error) {
//         res.status(500).json({ message: "Error fetching study material", error });
//     }
// };

// const deleteStudyMaterial = async (req, res) => {
//     try {
//         const material = await StudyMaterial.findById(req.params.id);
//         if (!material) {
//             return res.status(404).json({ success: false, message: 'Material not found' });
//         }

//         await material.deleteOne();

//         await Topic.findByIdAndUpdate(material.topic, { $pull: { studyMaterial: req.params.id } });

//         res.status(200).json({ success: true, message: 'Material deleted successfully' });
//     } catch (error) {
//         res.status(500).json({ success: false, message: 'Error deleting material', error });
//     }
// };

// module.exports = {
//     createStudyMaterial,
//     getAllStudyMaterials,
//     getMaterialById,
//     updateMaterial,
//     deleteStudyMaterial
// };


const StudyMaterial = require("../Models/StudyMaterialModel");
const Topic = require('../Models/TopicModel.js');

// Add Study Material 
const createStudyMaterial = async (req, res) => {
    try {

        const { title, description, subject, chapter, topic, pdf_link } = req.body;
        let file_url = null; 

        if (req.file) {
            file_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        if (!file_url && !pdf_link) {
            return res.status(400).json({ message: "Either a PDF file upload or a Google Drive PDF link is required." });
        }

        const studyMaterial = new StudyMaterial({
            title,
            description,
            subject,
            chapter,
            topic,
            file_url, 
            pdf_link 
        });

        const savedStudyMaterial = await studyMaterial.save();

        await Topic.findByIdAndUpdate(topic, { $push: { studyMaterial: savedStudyMaterial._id } });

        res.status(201).json({ message: "Study Material added successfully!", studyMaterial: savedStudyMaterial });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message, errors: error.errors });
        }
        res.status(500).json({ message: "Error adding study material", error: error.message });
    }
};

// Update Study Material
const updateMaterial = async (req, res) => {
    try {
        const { title, description, subject, chapter, topic, pdf_link } = req.body;
        const material = await StudyMaterial.findById(req.params.id);

        if (!material) {
            return res.status(404).json({ success: false, message: 'Material not found' });
        }

        // Update basic fields
        material.title = title;
        material.description = description;
        material.subject = subject;
        material.chapter = chapter;
        material.topic = topic;

        if (req.file) {
            material.file_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
            material.pdf_link = undefined; 
        } else if (pdf_link !== undefined) { 
            material.pdf_link = pdf_link;
            material.file_url = undefined; 
        } else if (req.body.file_url === undefined && req.body.pdf_link === undefined && !req.file) {
            if (req.body.file_url === '') material.file_url = undefined;
            if (req.body.pdf_link === '') material.pdf_link = undefined;
        }

        if (!material.file_url && !material.pdf_link) {
            return res.status(400).json({ message: "After update, either a PDF file or a Google Drive PDF link must be present." });
        }

        await material.save();
        res.status(200).json({ success: true, message: 'Material updated successfully', material });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: error.message, errors: error.errors });
        }
        res.status(500).json({ success: false, message: 'Error updating material', error: error.message });
    }
};

const getAllStudyMaterials = async (req, res) => {
    try {
        const materials = await StudyMaterial.find().populate('subject chapter topic');
        res.status(200).json({ success: true, materials });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching materials', error: error.message });
    }
};

const getMaterialById = async (req, res) => {
    try {
        const material = await StudyMaterial.findById(req.params.id).populate("subject chapter topic");
        if (!material) return res.status(404).json({ message: "Study Material not found" });

        res.json(material);
    } catch (error) {
        res.status(500).json({ message: "Error fetching study material", error: error.message });
    }
};

const deleteStudyMaterial = async (req, res) => {
    try {
        const material = await StudyMaterial.findById(req.params.id);
        if (!material) {
            return res.status(404).json({ success: false, message: 'Material not found' });
        }

        await material.deleteOne();

        await Topic.findByIdAndUpdate(material.topic, { $pull: { studyMaterial: req.params.id } });

        res.status(200).json({ success: true, message: 'Material deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting material', error: error.message });
    }
};

module.exports = {
    createStudyMaterial,
    getAllStudyMaterials,
    getMaterialById,
    updateMaterial,
    deleteStudyMaterial
};
