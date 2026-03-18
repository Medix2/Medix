const Flashcard = require('../Models/FlashcardModel');
const Subject = require('../Models/FlashcardSubjectModel');
const Chapter = require('../Models/FlashcardChapterModel');
const Topic = require('../Models/FlashcardTopicModel');
const fs = require('fs');

// Create a single flashcard
const createFlashcard = async (req, res) => {
    try {
        const { subject, chapter, topic, questionText, questionImage, answerText, answerImage, flashcardCategory } = req.body;

        if (!subject || !chapter || !topic) {
            return res.status(400).json({ success: false, message: 'Subject, Chapter, and Topic are required.' });
        }
        if (!questionText && !questionImage) {
            return res.status(400).json({ success: false, message: 'Either question text or question image is required.' });
        }

        const flashcard = await new Flashcard({
            subject, chapter, topic, questionText, questionImage, answerText, answerImage,
            flashcardCategory: flashcardCategory || undefined
        }).save();

        res.status(201).json({ success: true, message: 'Flashcard created', flashcard });
    } catch (error) {
        console.error('Error creating flashcard:', error);
        res.status(500).json({ success: false, message: 'Error creating flashcard' });
    }
};

// Get all flashcards with filters and pagination
const getAllFlashcards = async (req, res) => {
    try {
        const { page = 1, limit = 100, subject, chapter, topic, search } = req.query;
        const filter = {};
        if (subject) filter.subject = subject;
        if (chapter) filter.chapter = chapter;
        if (topic) filter.topic = topic;
        if (req.query.flashcardCategory) filter.flashcardCategory = req.query.flashcardCategory;
        if (search) {
            filter.$or = [
                { questionText: { $regex: search, $options: 'i' } },
                { answerText: { $regex: search, $options: 'i' } }
            ];
        }

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const [flashcards, total] = await Promise.all([
            Flashcard.find(filter)
                .populate('subject', 'name')
                .populate('chapter', 'name')
                .populate('topic', 'name')
                .populate('flashcardCategory', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Flashcard.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: flashcards,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum)
        });
    } catch (error) {
        console.error('Error fetching flashcards:', error);
        res.status(500).json({ success: false, message: 'Error fetching flashcards' });
    }
};

// Delete a flashcard
const deleteFlashcard = async (req, res) => {
    try {
        const { id } = req.params;
        await Flashcard.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: 'Flashcard deleted' });
    } catch (error) {
        console.error('Error deleting flashcard:', error);
        res.status(500).json({ success: false, message: 'Error deleting flashcard' });
    }
};

// Update a flashcard
const updateFlashcard = async (req, res) => {
    try {
        const { id } = req.params;
        const { subject, chapter, topic, questionText, questionImage, answerText, answerImage, flashcardCategory } = req.body;
        const flashcard = await Flashcard.findByIdAndUpdate(id, {
            subject, chapter, topic, questionText, questionImage, answerText, answerImage,
            flashcardCategory: flashcardCategory || undefined
        }, { new: true });
        if (!flashcard) return res.status(404).json({ success: false, message: 'Flashcard not found' });
        res.status(200).json({ success: true, message: 'Flashcard updated', flashcard });
    } catch (error) {
        console.error('Error updating flashcard:', error);
        res.status(500).json({ success: false, message: 'Error updating flashcard' });
    }
};

// Simple CSV line parser (handles quoted fields with commas)
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

// Import flashcards from CSV
const importFlashcardsCSV = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No CSV file uploaded.' });
        }

        const fileContent = fs.readFileSync(req.file.path, 'utf-8');
        const lines = fileContent.split(/\r?\n/).filter(l => l.trim());

        if (lines.length < 2) {
            return res.status(400).json({ success: false, message: 'CSV file is empty or has no data rows.' });
        }

        // Skip header row
        const dataLines = lines.slice(1);

        // Cache lookups
        const subjectCache = {};
        const chapterCache = {};
        const topicCache = {};

        const allSubjects = await Subject.find().lean();
        allSubjects.forEach(s => { subjectCache[s.name.toLowerCase().trim()] = s._id; });

        const allChapters = await Chapter.find().lean();
        allChapters.forEach(c => { chapterCache[c.name.toLowerCase().trim()] = c._id; });

        const allTopics = await Topic.find().lean();
        allTopics.forEach(t => { topicCache[t.name.toLowerCase().trim()] = t._id; });

        const flashcards = [];
        const errors = [];

        for (let i = 0; i < dataLines.length; i++) {
            const cols = parseCSVLine(dataLines[i]);
            // Expected: Subject, Chapter, Topic, Question, Question image(link), Answer, Answer image(link)
            if (cols.length < 4) {
                errors.push(`Row ${i + 2}: Not enough columns`);
                continue;
            }

            const [subName, chapName, topicName, questionText, questionImage, answerText, answerImage] = cols;

            const subjectId = subjectCache[subName?.toLowerCase().trim()];
            const chapterId = chapterCache[chapName?.toLowerCase().trim()];
            const topicId = topicCache[topicName?.toLowerCase().trim()];

            if (!subjectId) { errors.push(`Row ${i + 2}: Subject "${subName}" not found`); continue; }
            if (!chapterId) { errors.push(`Row ${i + 2}: Chapter "${chapName}" not found`); continue; }
            if (!topicId) { errors.push(`Row ${i + 2}: Topic "${topicName}" not found`); continue; }

            if (!questionText && !questionImage) {
                errors.push(`Row ${i + 2}: No question text or image`);
                continue;
            }

            flashcards.push({
                subject: subjectId,
                chapter: chapterId,
                topic: topicId,
                questionText: questionText || '',
                questionImage: questionImage || '',
                answerText: answerText || '',
                answerImage: answerImage || '',
            });
        }

        let inserted = 0;
        if (flashcards.length > 0) {
            const result = await Flashcard.insertMany(flashcards);
            inserted = result.length;
        }

        // Cleanup uploaded file
        fs.unlinkSync(req.file.path);

        res.status(200).json({
            success: true,
            message: `Imported ${inserted} flashcards`,
            inserted,
            errors: errors.length > 0 ? errors : undefined
        });
    } catch (error) {
        console.error('Error importing CSV:', error);
        res.status(500).json({ success: false, message: 'Error importing CSV' });
    }
};

module.exports = { createFlashcard, getAllFlashcards, updateFlashcard, deleteFlashcard, importFlashcardsCSV };
