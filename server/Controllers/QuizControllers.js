const Quiz = require('../Models/QuizModel');
const MCQ = require('../Models/McqModel');
const Topic = require("../Models/TopicModel")

// Function to shuffle an array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

const quizController = {

    createQuiz: async (req, res) => {
        try {
            const { user, quizName, quizType, difficultyLevel, duration, selectedSubject, selectedChapters, selectedTopics, chapterMcqSelections, numberOfMcqs } = req.body;
            console.log("req.body:", req.body);

            let allSelectedMcqs = [];

            if (quizType === 'chapter-wise') {
                // Chapter-wise: fetch MCQs per chapter filtered by difficulty
                for (const chapterId of selectedChapters) {
                    const count = (chapterMcqSelections && chapterMcqSelections[chapterId]) || 10;

                    const query = { chapter: chapterId };
                    if (difficultyLevel) {
                        query.difficulty = difficultyLevel;
                    }

                    const chapterMcqs = await MCQ.find(query);

                    if (chapterMcqs.length === 0) continue;

                    const shuffled = shuffleArray([...chapterMcqs]);
                    const selected = shuffled.slice(0, count);
                    allSelectedMcqs = allSelectedMcqs.concat(selected.map(m => m._id));
                }

                if (allSelectedMcqs.length === 0) {
                    return res.status(400).json({ message: 'No MCQs found for selected chapters and difficulty.' });
                }

            } else {
                // Topic-wise: existing flow
                const topics = await Topic.find({ _id: { $in: selectedTopics } }).populate('mcqs');

                if (topics.length === 0) {
                    return res.status(400).json({ message: 'No topics found.' });
                }

                let allMcqs = [];
                topics.forEach(topic => {
                    if (topic.mcqs && topic.mcqs.length > 0) {
                        allMcqs = allMcqs.concat(topic.mcqs);
                    }
                });

                if (allMcqs.length === 0) {
                    return res.status(400).json({ message: 'No MCQs found in the selected topics.' });
                }

                allSelectedMcqs = shuffleArray([...allMcqs]).map(m => m._id);
                if (numberOfMcqs && numberOfMcqs > 0) {
                    allSelectedMcqs = allSelectedMcqs.slice(0, numberOfMcqs);
                }
            }

            // Final shuffle
            allSelectedMcqs = shuffleArray(allSelectedMcqs);

            const quiz = new Quiz({
                user,
                quizName,
                quizType,
                difficultyLevel: quizType === 'chapter-wise' ? difficultyLevel : undefined,
                numberOfMcqs: allSelectedMcqs.length,
                duration,
                selectedSubject,
                selectedChapters,
                selectedTopics: quizType === 'topic-wise' ? selectedTopics : [],
                mcqs: allSelectedMcqs,
            });

            await quiz.save();

            res.status(201).json({ quizId: quiz._id });
        } catch (error) {
            console.error("Error creating quiz:", error);
            if (error.name === "ValidationError") {
                return res.status(400).json({ message: "Validation error", errors: error.errors });
            }
            res.status(500).json({ message: "Internal server error.", error: error.message });
        }
    },

    getStudentQuizzes: async (req, res) => {
        try {
            const userId = req.params.user;
            const quizzes = await Quiz.find({ user: userId });
            res.status(200).json(quizzes);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
    getQuiz: async (req, res) => {
        try {
            const quizId = req.params.quizId;
            const quiz = await Quiz.findById(quizId);
            res.status(200).json(quiz);
            console.log(quiz);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
    getMcqs: async (req, res) => {
        try {
            const mcqs = req.params.mcqs.split(',');
            const mcq = await MCQ.find({ _id: { $in: mcqs } });
            res.status(200).json(mcq);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
};

module.exports = quizController;