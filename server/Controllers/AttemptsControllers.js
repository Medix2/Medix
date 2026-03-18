const PreparationAttempt = require("../Models/PreparationAttemptsModel");
const Topic = require("../Models/TopicModel");
const mongoose = require("mongoose");
const TestAttempt = require("../Models/TestAttemptModel");
const Test = require("../Models/TestModel");
const Quiz = require("../Models/QuizModel")
const QuizAttempt = require("../Models/QuizAttemptModel")
const XLSX = require('xlsx');
const User = require('../Models/UserModel');

// Save Preparation Attempt
const SavePreparationAttempt = async (req, res) => {
    try {
        const { user, topic, attemptedQuestions, startTime, endTime, score, timeTaken } = req.body;

        if (!user) {
            return res.status(400).json({ success: false, message: 'Missing user.' });
        }
        if (!topic) {
            return res.status(400).json({ success: false, message: 'Missing topic.' });
        }
        if (!attemptedQuestions || !Array.isArray(attemptedQuestions) || attemptedQuestions.length === 0) {
            return res.status(400).json({ success: false, message: 'Missing or invalid attemptedQuestions.' });
        }

        if (!startTime) {
            return res.status(400).json({ success: false, message: 'Missing startTime.' });
        }

        if (!endTime) {
            return res.status(400).json({ success: false, message: 'Missing endTime.' });
        }

        if (score === undefined || score === null) {
            return res.status(400).json({ success: false, message: 'Missing score.' });
        }

        if (timeTaken === undefined || timeTaken === null) {
            return res.status(400).json({ success: false, message: 'Missing timeTaken.' });
        }

        if (!mongoose.Types.ObjectId.isValid(user)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        if (!mongoose.Types.ObjectId.isValid(topic)) {
            return res.status(400).json({ success: false, message: 'Invalid topic ID.' });
        }

        const attempt = new PreparationAttempt({
            user,
            topic,
            attemptedQuestions,
            startTime,
            endTime,
            score,
            timeTaken,
        });

        const savedAttempt = await attempt.save();
        return res.status(201).json({ success: true, message: 'Preparation attempt saved successfully.', attempt: savedAttempt });

    } catch (error) {
        console.error('Error saving preparation attempt:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to save preparation attempt.', error: error.message });
    }
};

// Update an existing preparation attempt
const updateAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;
        const { attemptedQuestions } = req.body; 

        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({ success: false, message: 'Invalid attempt ID.' });
        }

        // Find the existing attempt
        const existingAttempt = await PreparationAttempt.findById(attemptId);

        if (!existingAttempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found.' });
        }

        // Update attemptedQuestions
        // if (attemptedQuestions && Array.isArray(attemptedQuestions)) {
        //     attemptedQuestions.forEach(updatedQuestion => {
        //         const existingQuestionIndex = existingAttempt.attemptedQuestions.findIndex(
        //             // q => q.question.toString() === updatedQuestion.question
        //             q => q.question.toString() === updatedQuestion.question.toString()

        //         );

        //         if (existingQuestionIndex !== -1) {
        //             existingAttempt.attemptedQuestions[existingQuestionIndex].selectedAnswer = updatedQuestion.selectedAnswer;
        //         } else {
        //             console.log(`Warning: Question ${updatedQuestion.question} not found in existing attempt.`);
        //         }
        //     });
        if (attemptedQuestions && Array.isArray(attemptedQuestions)) {
            attemptedQuestions.forEach(updatedQuestion => {
                const existingQuestionIndex = existingAttempt.attemptedQuestions.findIndex(
                    q => q.question.toString() === updatedQuestion.question.toString()
                );
        
                if (existingQuestionIndex !== -1) {
                    existingAttempt.attemptedQuestions[existingQuestionIndex].selectedAnswer = updatedQuestion.selectedAnswer;
                } else {
                    console.warn(`Question ${updatedQuestion.question} not found in existing attempt.`);
                }
            });
        
        }
        // Save the updated attempt
        existingAttempt.markModified('attemptedQuestions');
        const updatedAttempt = await existingAttempt.save();

        // const updatedAttempt = await existingAttempt.save();
        return res.status(200).json({ success: true, message: 'Attempt updated successfully.', attempt: updatedAttempt });

    } catch (error) {
        console.error('Error updating attempt:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to update attempt.', error: error.message });
    }
};

// Get all attempts of a user
const getPreparationAttempt = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        const attempts = await PreparationAttempt.find({ user: userId }).populate('topic'); 
        return res.status(200).json({ success: true, attempts });

    } catch (error) {
        console.error('Error fetching preparation attempts:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch preparation attempts.', error: error.message });
    }
};

// Get attempt by topic slug
const getPreparationAttemptByTopicSlug = async (req, res) => {
    try {
        const { slug } = req.params;

        if (!slug) {
            console.log("Error: Topic slug is missing.");
            return res.status(400).json({ success: false, message: 'Topic slug is required.' });
        }

        const topic = await Topic.findOne({ slug });

        if (!topic) {
            return res.status(404).json({ success: false, message: 'Topic not found.' });
        }

        const attempt = await PreparationAttempt.findOne({ topic: topic._id, user: req.user._id })
            .populate('attemptedQuestions.question');

        if (!attempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found for this topic.' });
        }

        return res.status(200).json({ success: true, attempt });

    } catch (error) {
        console.error('Error fetching preparation attempt by topic:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch preparation attempt.', error: error.message });
    }
};

// Check if the user has already attempted a topic
const checkAttempted = async (req, res) => {
    try {
        const { slug } = req.params;
        const { userId } = req.query;

        if (!slug || !userId) {
            return res.status(400).json({ success: false, message: 'Topic slug and user ID are required.' });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        const topic = await Topic.findOne({ slug });
        if (!topic) {
            return res.status(404).json({ success: false, message: 'Topic not found.' });
        }

        const attempt = await PreparationAttempt.findOne({ user: userId, topic: topic._id });

        return res.status(200).json({
            success: true,
            attempted: attempt ? true : false,
            attemptId: attempt ? attempt._id : null
        });

    } catch (error) {
        console.error('Error checking attempt status:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to check attempt status.', error: error.message });
    }
};




// ===============================================


// Test Attempt Controllers

// Save Test Attempt
// const saveTestAttempt = async (req, res) => {
//     try {
//         const { user, test, attemptedQuestions, startTime } = req.body;

//         if (!user || !test || !attemptedQuestions || !Array.isArray(attemptedQuestions) || attemptedQuestions.length === 0 || !startTime) {
//             return res.status(400).json({ success: false, message: 'Missing or invalid data.' });
//         }

//         if (!mongoose.Types.ObjectId.isValid(user) || !mongoose.Types.ObjectId.isValid(test)) {
//             return res.status(400).json({ success: false, message: 'Invalid user or test ID.' });
//         }

//         const attempt = new TestAttempt({
//             user,
//             test,
//             attemptedQuestions,
//             startTime,
//         });

//         const savedAttempt = await attempt.save();
//         return res.status(201).json({ success: true, message: 'Test attempt saved successfully.', attempt: savedAttempt });

//     } catch (error) {
//         console.error('Error saving test attempt:', error.message, error.stack);
//         return res.status(500).json({ success: false, message: 'Failed to save test attempt.', error: error.message });
//     }
// };

const saveTestAttempt = async (req, res) => {
    try {
        const { user, test, attemptedQuestions, startTime } = req.body;

        if (!user || !test || !Array.isArray(attemptedQuestions) || !startTime) {
            return res.status(400).json({ success: false, message: 'Missing or invalid data.' });
        }

        if (!mongoose.Types.ObjectId.isValid(user) || !mongoose.Types.ObjectId.isValid(test)) {
            return res.status(400).json({ success: false, message: 'Invalid user or test ID.' });
        }

        // 🔍 Check if an unfinished attempt exists
        const existing = await TestAttempt.findOne({
            user,
            test,
            score: { $exists: false }
        });

        if (existing) {
            return res.status(200).json({
                success: true,
                message: 'Unfinished attempt already exists.',
                attempt: existing
            });
        }

        const attempt = new TestAttempt({
            user,
            test,
            attemptedQuestions,
            startTime,
        });

        const savedAttempt = await attempt.save();
        return res.status(201).json({ success: true, message: 'Test attempt saved.', attempt: savedAttempt });

    } catch (error) {
        console.error('Error saving test attempt:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to save test attempt.', error: error.message });
    }
};


// Update Test Attempt
// const updateTestAttempt = async (req, res) => {
//     try {
//         const { attemptId } = req.params;
//         const { attemptedQuestions, endTime, score } = req.body;

//         if (!mongoose.Types.ObjectId.isValid(attemptId)) {
//             return res.status(400).json({ success: false, message: 'Invalid attempt ID.' });
//         }

//         const existingAttempt = await TestAttempt.findById(attemptId);

//         // if (!existingAttempt) {
//         //     return res.status(404).json({ success: false, message: 'Attempt not found.' });
//         // }

//         // if (attemptedQuestions && Array.isArray(attemptedQuestions)) {
//         //     attemptedQuestions.forEach(updatedQuestion => {
//         //         const existingQuestionIndex = existingAttempt.attemptedQuestions.findIndex(
//         //             q => q.question.toString() === updatedQuestion.question
//         //         );

//         //         if (existingQuestionIndex !== -1) {
//         //             existingAttempt.attemptedQuestions[existingQuestionIndex].selectedAnswer = updatedQuestion.selectedAnswer;
//         //         }
//         //     });
//         // }

//         attemptedQuestions.forEach(updatedQuestion => {
//     const existingQuestionIndex = existingAttempt.attemptedQuestions.findIndex(
//         q => q.question.toString() === updatedQuestion.question
//     );

//     if (existingQuestionIndex !== -1) {
//         // 🔁 Update existing
//         existingAttempt.attemptedQuestions[existingQuestionIndex] = {
//             ...existingAttempt.attemptedQuestions[existingQuestionIndex],
//             selectedAnswer: updatedQuestion.selectedAnswer,
//             isCorrect: updatedQuestion.isCorrect
//         };
//     } else {
//         // ➕ Add new question attempt
//         existingAttempt.attemptedQuestions.push({
//             question: updatedQuestion.question,
//             selectedAnswer: updatedQuestion.selectedAnswer,
//             isCorrect: updatedQuestion.isCorrect
//         });
//     }
// });


//         existingAttempt.endTime = endTime;
//         existingAttempt.score = score;

//         const updatedAttempt = await existingAttempt.save();
//         return res.status(200).json({ success: true, message: 'Test attempt updated successfully.', attempt: updatedAttempt });

//     } catch (error) {
//         console.error('Error updating test attempt:', error.message, error.stack);
//         return res.status(500).json({ success: false, message: 'Failed to update test attempt.', error: error.message });
//     }
// };

// const updateTestAttempt = async (req, res) => {
//     try {
//         const { attemptId } = req.params;
//         const { attemptedQuestions, endTime, score } = req.body;

//         if (!mongoose.Types.ObjectId.isValid(attemptId)) {
//             return res.status(400).json({ success: false, message: 'Invalid attempt ID.' });
//         }

//         const existingAttempt = await TestAttempt.findById(attemptId);

//         if (!existingAttempt) {
//             return res.status(404).json({ success: false, message: 'Attempt not found.' });
//         }

//         if (Array.isArray(attemptedQuestions)) {
//             attemptedQuestions.forEach(updatedQuestion => {
//                 if (
//                     updatedQuestion &&
//                     updatedQuestion.question &&
//                     typeof updatedQuestion.question === 'string'
//                 ) {
//                     const index = existingAttempt.attemptedQuestions.findIndex(
//                         q =>
//                             q &&
//                             q.question &&
//                             q.question.toString() === updatedQuestion.question
//                     );

//                     if (index !== -1) {
//                         // Update existing question
//                         existingAttempt.attemptedQuestions[index].selectedAnswer =
//                             updatedQuestion.selectedAnswer;
//                         existingAttempt.attemptedQuestions[index].isCorrect =
//                             updatedQuestion.isCorrect;
//                     } else {
//                         // Add new question safely
//                         existingAttempt.attemptedQuestions.push({
//                             question: updatedQuestion.question,
//                             selectedAnswer: updatedQuestion.selectedAnswer,
//                             isCorrect: updatedQuestion.isCorrect,
//                         });
//                     }
//                 }
//             });
//         }

//         existingAttempt.endTime = endTime || new Date();
//         existingAttempt.score = typeof score === 'number' ? score : 0;

//         const updatedAttempt = await existingAttempt.save();
//         return res.status(200).json({
//             success: true,
//             message: 'Test attempt updated successfully.',
//             attempt: updatedAttempt,
//         });
//     } catch (error) {
//         console.error('❌ Backend Error (updateTestAttempt):', error.message, error.stack);
//         return res.status(500).json({
//             success: false,
//             message: 'Failed to update test attempt.',
//             error: error.message,
//         });
//     }
// };


const updateTestAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;
        const { attemptedQuestions, endTime, score, timeTaken, totalPauseDuration } = req.body;

        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid attempt ID.',
            });
        }

        // Build update object with all necessary fields
        const updateFields = {
            endTime: endTime || new Date(),
            score: typeof score === 'number' ? score : 0,
            timeTaken: typeof timeTaken === 'number' ? timeTaken : 0,
            totalPauseDuration: typeof totalPauseDuration === 'number' ? totalPauseDuration : 0,
        };

        if (Array.isArray(attemptedQuestions)) {
            updateFields.attemptedQuestions = attemptedQuestions.map((q) => ({
                question: q.question,
                selectedAnswer: q.selectedAnswer,
                isCorrect: q.isCorrect,
            }));
        }

        const updatedAttempt = await TestAttempt.findByIdAndUpdate(
            attemptId,
            { $set: updateFields },
            { new: true } // Return the updated document
        );

        if (!updatedAttempt) {
            return res.status(404).json({
                success: false,
                message: 'Test attempt not found.',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Test attempt updated successfully.',
            attempt: updatedAttempt,
        });
    } catch (error) {
        console.error('❌ Backend Error (updateTestAttempt):', error.message, error.stack);
        return res.status(500).json({
            success: false,
            message: 'Failed to update test attempt.',
            error: error.message,
        });
    }
};




// Check if the user has already attempted a test
const checkTestAttempted = async (req, res) => {
    try {
        const { slug } = req.params;
        const { userId } = req.query;

        if (!slug || !userId) {
            return res.status(400).json({ success: false, message: 'Test slug and user ID are required.' });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        const test = await Test.findOne({ slug });
        if (!test) {
            return res.status(404).json({ success: false, message: 'Test not found.' });
        }

        const attempt = await TestAttempt.findOne({ user: userId, test: test._id });

        return res.status(200).json({
            success: true,
            attempted: attempt ? true : false,
            attemptId: attempt ? attempt._id : null
        });

    } catch (error) {
        console.error('Error checking test attempt status:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to check test attempt status.', error: error.message });
    }
};


// Get all attempts of a user for tests
const getTestAttempt = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        const attempts = await TestAttempt.find({ user: userId }).populate('test');
        return res.status(200).json({ success: true, attempts });

    } catch (error) {
        console.error('Error fetching test attempts:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test attempts.', error: error.message });
    }
};

// Get attempt by test slug
// const getTestAttemptByTestSlug = async (req, res) => {
//     try {
//         const { slug } = req.params;

//         if (!slug) {
//             return res.status(400).json({ success: false, message: 'Test slug is required.' });
//         }

//         const test = await Test.findOne({ slug });

//         if (!test) {
//             return res.status(404).json({ success: false, message: 'Test not found.' });
//         }

//         const attempt = await TestAttempt.findOne({ test: test._id, user: req.user._id })
//             .populate('attemptedQuestions.question');

//         if (!attempt) {
//             return res.status(404).json({ success: false, message: 'Attempt not found for this test.' });
//         }

//         return res.status(200).json({ success: true, attempt });

//     } catch (error) {
//         console.error('Error fetching test attempt by test:', error.message, error.stack);
//         return res.status(500).json({ success: false, message: 'Failed to fetch test attempt.', error: error.message });
//     }
// };

// Update the original getTestAttemptByTestSlug function in server/Controllers/AttemptsControllers.js

// Update the getTestAttemptByTestSlug function in server/Controllers/AttemptsControllers.js

const getTestAttemptByTestSlug = async (req, res) => {
    try {
        const { slug } = req.params;

        if (!slug) {
            return res.status(400).json({ success: false, message: 'Test slug is required.' });
        }

        const test = await Test.findOne({ slug });

        if (!test) {
            return res.status(404).json({ success: false, message: 'Test not found.' });
        }

        // Get the latest attempt with full population
        const attempts = await TestAttempt.find({ 
            test: test._id, 
            user: req.user._id 
        })
        .sort({ _id: -1 }) // Sort by _id (newest first)
        .limit(1) // Get only the first (latest) result
        .populate({
            path: 'attemptedQuestions.question',
            populate: {
                path: 'subject chapter topic',
                select: 'name slug'
            }
        });

        if (!attempts || attempts.length === 0) {
            return res.status(404).json({ success: false, message: 'Attempt not found for this test.' });
        }

        const attempt = attempts[0]; // Get the first (latest) attempt
        
        // Add calculated fields for better frontend handling
        const enhancedAttempt = {
            ...attempt.toObject(),
            totalQuestions: attempt.attemptedQuestions.length,
            completedAt: attempt.endTime || attempt.updatedAt,
            duration: attempt.timeTaken || 0,
        };

        return res.status(200).json({ success: true, attempt: enhancedAttempt });

    } catch (error) {
        console.error('Error fetching test attempt by test:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test attempt.', error: error.message });
    }
};

// Get all test results with student information (Admin access) — Paginated
const getAllTestResultsWithStudent = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const search = (req.query.search || '').trim();
        const skip = (page - 1) * limit;

        // Build base query — only completed attempts (with endTime)
        let matchQuery = { endTime: { $exists: true, $ne: null } };

        // If searching, we need to filter after populate, so fetch broader first
        // We'll use aggregation for efficient search
        if (search) {
            const searchRegex = new RegExp(search, 'i');

            // Find matching test IDs
            const matchingTests = await Test.find({ name: searchRegex }).select('_id');
            const matchingTestIds = matchingTests.map(t => t._id);

            // Find matching user IDs
            const matchingUsers = await User.find({
                $or: [{ name: searchRegex }, { email: searchRegex }]
            }).select('_id');
            const matchingUserIds = matchingUsers.map(u => u._id);

            matchQuery.$or = [
                { test: { $in: matchingTestIds } },
                { user: { $in: matchingUserIds } }
            ];
        }

        // Get total count first
        const totalCount = await TestAttempt.countDocuments(matchQuery);

        // Fetch paginated results (newest first)
        const attempts = await TestAttempt.find(matchQuery)
            .populate({ path: 'user', select: 'name email _id', model: 'users' })
            .populate('test', 'name')
            .select('score timeTaken testduration startTime endTime')
            .sort({ _id: -1 })
            .skip(skip)
            .limit(limit);

        const resultsWithStudentInfo = attempts.map(attempt => ({
            attemptId: attempt._id,
            studentName: attempt.user ? attempt.user.name : 'N/A',
            studentEmail: attempt.user ? attempt.user.email : 'N/A',
            studentId: attempt.user ? attempt.user._id : 'N/A',
            testName: attempt.test ? attempt.test.name : 'N/A',
            score: attempt.score,
            timeTaken: attempt.timeTaken || attempt.testduration,
            startTime: attempt.startTime,
            endTime: attempt.endTime,
        }));

        // Only fetch allTests once (for dropdown), not in every row
        const allTests = await Test.find({}).select('name _id').lean();

        return res.status(200).json({
            success: true,
            results: resultsWithStudentInfo,
            allTests,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
            },
        });

    } catch (error) {
        console.error('Error fetching all test results with student info:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test results.', error: error.message });
    }
};

const downloadTestResultsExcel = async (req, res) => {
    try {
        const { testName } = req.query; // Get testName from query parameters

        let query = {};
        if (testName) {
            // First, find the Test ID based on the testName
            const test = await Test.findOne({ name: testName });
            if (test) {
                query = { test: test._id }; // Filter test attempts by test ID
            } else {
                return res.status(404).json({ success: false, message: 'Test not found with the provided name.' });
            }
        }

        const attempts = await TestAttempt.find(query)
            .populate({
                path: 'user',
                select: 'name email _id',
                model: 'users' // Ensure this matches your User model name
            })
            .populate('test', 'name')
            .select('score testduration startTime endTime');

        if (!attempts || attempts.length === 0) {
            return res.status(404).json({ success: false, message: 'No test attempts found for the selected criteria.' });
        }

        // Prepare data in a format suitable for XLSX
        const dataForExcel = attempts.map(attempt => ({
            'Attempt ID': attempt._id ? attempt._id.toString() : 'N/A', // Convert ObjectId to string
            'Student Name': attempt.user ? attempt.user.name : 'N/A',
            'Student Email': attempt.user ? attempt.user.email : 'N/A',
            'Student ID': attempt.user ? attempt.user._id.toString() : 'N/A', // Convert ObjectId to string
            'Test Name': attempt.test ? attempt.test.name : 'N/A',
            'Score': attempt.score,
            'Time Taken (seconds)': attempt.testduration,
            'Start Time': attempt.startTime ? new Date(attempt.startTime).toLocaleString() : 'N/A',
            'End Time': attempt.endTime ? new Date(attempt.endTime).toLocaleString() : 'N/A',
        }));

        // Create a new worksheet from the JSON data
        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);

        // Create a new workbook and add the worksheet
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Results');

        // Generate the Excel file buffer
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

        // Set response headers for Excel file download
        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=TestResults_${testName ? testName.replace(/\s/g, '_') : 'All'}_${Date.now()}.xlsx`
        );

        // Send the buffer to the client
        res.send(excelBuffer);

    } catch (error) {
        console.error('Error generating Excel file:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to generate Excel report.', error: error.message });
    }
};

// Add this to server/Controllers/AttemptsControllers.js

// Get latest attempt by test slug for a specific user
const getLatestTestAttemptByTestSlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const { userId } = req.query; // Get userId from query params

        if (!slug) {
            return res.status(400).json({ success: false, message: 'Test slug is required.' });
        }

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required.' });
        }

        const test = await Test.findOne({ slug });

        if (!test) {
            return res.status(404).json({ success: false, message: 'Test not found.' });
        }

        // ✅ FIXED: Get the latest attempt by sorting by creation date
        const attempt = await TestAttempt.findOne({ 
            test: test._id, 
            user: userId 
        })
        .sort({ createdAt: -1 }) // Sort by creation date, newest first
        .populate('attemptedQuestions.question');

        if (!attempt) {
            return res.status(404).json({ success: false, message: 'No attempts found for this test.' });
        }

        return res.status(200).json({ success: true, attempt });

    } catch (error) {
        console.error('Error fetching latest test attempt by test:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test attempt.', error: error.message });
    }
};

// Get all attempts for a user and test (for comparison)
const getUserTestAttempts = async (req, res) => {
    try {
        const { slug } = req.params;
        const { userId } = req.query;

        if (!slug || !userId) {
            return res.status(400).json({ success: false, message: 'Test slug and User ID are required.' });
        }

        const test = await Test.findOne({ slug });

        if (!test) {
            return res.status(404).json({ success: false, message: 'Test not found.' });
        }

        // Get all attempts for this user and test, sorted by creation date
        const attempts = await TestAttempt.find({ 
            test: test._id, 
            user: userId 
        })
        .sort({ createdAt: -1 }) // Sort by creation date, newest first
        .populate('attemptedQuestions.question')
        .select('_id score startTime endTime timeTaken createdAt');

        return res.status(200).json({ success: true, attempts });

    } catch (error) {
        console.error('Error fetching user test attempts:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test attempts.', error: error.message });
    }
};

// Get specific attempt by ID
const getTestAttemptById = async (req, res) => {
    try {
        const { attemptId } = req.params;

        if (!attemptId) {
            return res.status(400).json({ success: false, message: 'Attempt ID is required.' });
        }

        const attempt = await TestAttempt.findById(attemptId)
            .populate('attemptedQuestions.question');

        if (!attempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found.' });
        }

        return res.status(200).json({ success: true, attempt });

    } catch (error) {
        console.error('Error fetching test attempt by ID:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch test attempt.', error: error.message });
    }
};







// Quiz Attempt Controllers

// Save quiz Attempt
const saveQuizAttempt = async (req, res) => {
    try {
        const { user, quiz, attemptedQuestions, startTime } = req.body;

        if (!user || !quiz || !attemptedQuestions || !Array.isArray(attemptedQuestions) || attemptedQuestions.length === 0 || !startTime) {
            return res.status(400).json({ success: false, message: 'Missing or invalid data.' });
        }

        if (!mongoose.Types.ObjectId.isValid(user) || !mongoose.Types.ObjectId.isValid(quiz)) {
            return res.status(400).json({ success: false, message: 'Invalid user or test ID.' });
        }

        const attempt = new QuizAttempt({
            user,
            quiz,
            attemptedQuestions,
            startTime,
        });

        const savedAttempt = await attempt.save();
        return res.status(201).json({ success: true, message: 'Quiz attempt saved successfully.', attempt: savedAttempt });

    } catch (error) {
        console.error('Error saving quiz attempt:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to save quiz attempt.', error: error.message });
    }
};

// Update quiz Attempt
const updateQuizAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;
        const { attemptedQuestions, endTime, score } = req.body;

        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({ success: false, message: 'Invalid attempt ID.' });
        }

        const existingAttempt = await QuizAttempt.findById(attemptId);

        if (!existingAttempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found.' });
        }

        if (attemptedQuestions && Array.isArray(attemptedQuestions)) {
            attemptedQuestions.forEach(updatedQuestion => {
                const existingQuestionIndex = existingAttempt.attemptedQuestions.findIndex(
                    q => q.question.toString() === updatedQuestion.question
                );

                if (existingQuestionIndex !== -1) {
                    existingAttempt.attemptedQuestions[existingQuestionIndex].selectedAnswer = updatedQuestion.selectedAnswer;
                }
            });
        }

        existingAttempt.endTime = endTime;
        existingAttempt.score = score;

        const updatedAttempt = await existingAttempt.save();
        return res.status(200).json({ success: true, message: 'quiz attempt updated successfully.', attempt: updatedAttempt });

    } catch (error) {
        console.error('Error updating quiz attempt:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to update quiz attempt.', error: error.message });
    }
};

// Check if the user has already attempted a quiz
const checkQuizAttempted = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { userId } = req.query;

        if (!quizId || !userId) {
            return res.status(400).json({ success: false, message: 'quiz ID and user ID are required.' });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        if (!mongoose.Types.ObjectId.isValid(quizId)) {
            return res.status(400).json({ success: false, message: 'Invalid quiz ID.' });
        }

        const quiz = await Quiz.findById(quizId); 
        if (!quiz) {
            return res.status(404).json({ success: false, message: 'Quiz not found.' });
        }

        const attempt = await QuizAttempt.findOne({ user: userId, quiz: quiz._id });

        return res.status(200).json({
            success: true,
            attempted: attempt ? true : false,
            attemptId: attempt ? attempt._id : null,
        });
    } catch (error) {
        console.error('Error checking quiz attempt status:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to check quiz attempt status.', error: error.message });
    }
};


// Get all attempts of a user for tests
const getQuizAttempt = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID.' });
        }

        const attempts = await QuizAttempt.find({ user: userId }).populate('quiz');
        return res.status(200).json({ success: true, attempts });

    } catch (error) {
        console.error('Error fetching quiz attempts:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch quiz attempts.', error: error.message });
    }
};

// Get attempt by test slug
const getQuizAttemptByQuizSlug = async (req, res) => {
    try {
        const { quizId } = req.params;

        if (!quizId) {
            return res.status(400).json({ success: false, message: 'quiz slug is required.' });
        }

        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({ success: false, message: 'quiz not found.' });
        }

        const attempt = await QuizAttempt.findOne({ quiz: quiz._id, user: req.user._id })
            .populate('attemptedQuestions.question');

        if (!attempt) {
            return res.status(404).json({ success: false, message: 'Attempt not found for this quiz.' });
        }

        return res.status(200).json({ success: true, attempt });

    } catch (error) {
        console.error('Error fetching quiz attempt by test:', error.message, error.stack);
        return res.status(500).json({ success: false, message: 'Failed to fetch quiz attempt.', error: error.message });
    }
};



module.exports = {
    SavePreparationAttempt,
    getPreparationAttempt,
    getPreparationAttemptByTopicSlug,
    checkAttempted,
    updateAttempt,
    saveTestAttempt,
    updateTestAttempt,
    checkTestAttempted,
    getTestAttempt,
    getTestAttemptByTestSlug,
    getAllTestResultsWithStudent,
    saveQuizAttempt,
    updateQuizAttempt,
    checkQuizAttempted,
    getQuizAttempt,
    getQuizAttemptByQuizSlug,
    downloadTestResultsExcel,
    getLatestTestAttemptByTestSlug,
    getUserTestAttempts,
    getTestAttemptById
};