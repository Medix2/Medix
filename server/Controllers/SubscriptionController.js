const Subscription = require('../Models/SubscriptionModel');
const User = require('../Models/UserModel');
const fs = require('node:fs');

// Create Subscription with Image Upload
// const createSubscription = async (req, res) => {
//     try {
//         const isDefaultValue = req.body.isDefault;

//         // Explicitly check if isDefaultValue is the boolean true OR the string "true"
//         if (isDefaultValue === true || isDefaultValue === 'true') {
//             const existingDefault = await Subscription.findOne({ isDefault: true });
//             if (existingDefault) {
//                 return res.status(400).json({ success: false, message: 'Only one default subscription is allowed' });
//             }
//         }

//         const subscriptionData = {
//             name: req.body.name,
//             duration: parseInt(req.body.duration),
//             durationUnit: req.body.durationUnit,
//             price: parseFloat(req.body.price),
//             isDefault: isDefaultValue === 'true',
//             description: req.body.description,
//             // Handle multiple categories (expecting an array from the frontend)
//             categories: Array.isArray(req.body.categories) ? req.body.categories : (req.body.categories ? req.body.categories.split(',') : []),
//             // Handle multiple test sessions (expecting an array from the frontend)
//             testSessions: Array.isArray(req.body.testSessions) ? req.body.testSessions : (req.body.testSessions ? req.body.testSessions.split(',') : []),
//         };

//         if (req.file) {
//             subscriptionData.image = req.file.path;
//         }

//         const subscription = new Subscription(subscriptionData);
//         await subscription.save();
//         res.status(201).json({ success: true, subscription });
//     } catch (error) {
//         console.error("Error creating subscription:", error);
//         res.status(500).json({ success: false, message: error.message });
//     }
// };

const createSubscription = async (req, res) => {
    try {
      const {
        name,
        duration,
        durationUnit,
        categories,
        testSessions,
        price,
        isDefault,
        show,
        description,
      } = req.body;
  
      const imagePath = req.file
        ? `uploads/general/${req.file.filename}`
        : null;
  
      const newSubscription = new Subscription({
        name,
        duration,
        durationUnit,
        categories,
        testSessions,
        flashcardCategories: Array.isArray(req.body.flashcardCategories) ? req.body.flashcardCategories : (req.body.flashcardCategories ? req.body.flashcardCategories.split(',') : []),
        price,
        originalPrice: parseFloat(req.body.originalPrice) || 0,
        isDefault,
        show,
        description,
        image: imagePath,
        tag: req.body.tag || '',
        tags: Array.isArray(req.body.tags) ? req.body.tags : (req.body.tags ? req.body.tags.split(',') : []),
        slotsUsed: parseInt(req.body.slotsUsed) || 0,
        slotsTotal: parseInt(req.body.slotsTotal) || 0,
        showGuest: req.body.showGuest === 'true' || req.body.showGuest === true,
      });
  
      await newSubscription.save();
      res.status(201).json({ success: true, data: newSubscription });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  };
  

// Get All Subscriptions (Populate Image Path) - No changes needed for handling multiple selections
const getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find()
            .populate('categories', 'name')
            .populate('testSessions', 'name')
            .populate('flashcardCategories', 'name');

        // Count active subscribers per subscription
        const subscriberCounts = await User.aggregate([
            { $unwind: '$subscriptions' },
            { $match: { 'subscriptions.active': true } },
            { $group: { _id: '$subscriptions.subscriptionId', count: { $sum: 1 } } }
        ]);

        const countMap = {};
        subscriberCounts.forEach(item => { countMap[item._id.toString()] = item.count; });

        const subsWithCounts = subscriptions.map(sub => {
            const obj = sub.toObject();
            obj.subscriberCount = countMap[sub._id.toString()] || 0;
            return obj;
        });

        res.status(200).json({ success: true, subscriptions: subsWithCounts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get Subscription by ID (Populate Image Path) - No changes needed for handling multiple selections
const getSubscriptionById = async (req, res) => {
    try {
        const subscription = await Subscription.findById(req.params.id)
            .populate('categories', 'name')
            .populate('testSessions', 'name')
            .populate('flashcardCategories', 'name');
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found' });
        }
        res.status(200).json({ success: true, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update Subscription (Handle Image Update and Multiple Selections)
const updateSubscription = async (req, res) => {
    try {
        const subscriptionId = req.params.id;
        const updateData = {
            name: req.body.name,
            duration: parseInt(req.body.duration),
            durationUnit: req.body.durationUnit,
            price: parseFloat(req.body.price),
            isDefault: req.body.isDefault === 'true',
            show: req.body.show === 'true',
            description: req.body.description,
            // Handle multiple categories (expecting an array from the frontend)
            categories: Array.isArray(req.body.categories) ? req.body.categories : (req.body.categories ? req.body.categories.split(',') : []),
            // Handle multiple test sessions (expecting an array from the frontend)
            testSessions: Array.isArray(req.body.testSessions) ? req.body.testSessions : (req.body.testSessions ? req.body.testSessions.split(',') : []),
            flashcardCategories: Array.isArray(req.body.flashcardCategories) ? req.body.flashcardCategories : (req.body.flashcardCategories ? req.body.flashcardCategories.split(',') : []),
            tag: req.body.tag || '',
            tags: Array.isArray(req.body.tags) ? req.body.tags : (req.body.tags ? req.body.tags.split(',') : []),
            slotsUsed: parseInt(req.body.slotsUsed) || 0,
            slotsTotal: parseInt(req.body.slotsTotal) || 0,
            originalPrice: parseFloat(req.body.originalPrice) || 0,
            showGuest: req.body.showGuest === 'true' || req.body.showGuest === true,
        };

        if (req.file) {
            // If a new image is uploaded, update the image path (relative, matching create format)
            updateData.image = `uploads/general/${req.file.filename}`;

            // Optionally, delete the old image if it exists
            const existingSubscription = await Subscription.findById(subscriptionId);
            if (existingSubscription && existingSubscription.image) {
                fs.unlink(existingSubscription.image, (err) => {
                    if (err) {
                        console.error("Error deleting old image:", err);
                    }
                });
            }
        }

        const subscription = await Subscription.findByIdAndUpdate(subscriptionId, updateData, { new: true, runValidators: true })
            .populate('categories', 'name')
            .populate('testSessions', 'name')
            .populate('flashcardCategories', 'name');
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found' });
        }
        res.status(200).json({ success: true, subscription });
    } catch (error) {
        console.error("Error updating subscription:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Subscription (Handle Image Deletion) - No changes needed for handling multiple selections
const deleteSubscription = async (req, res) => {
    try {
        const subscriptionId = req.params.id;
        const subscription = await Subscription.findByIdAndDelete(subscriptionId);
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found' });
        }

        // Optionally, delete the image file associated with the deleted subscription
        if (subscription.image) {
            fs.unlink(subscription.image, (err) => {
                if (err) {
                    console.error("Error deleting image:", err);
                }
            });
        }

        res.status(200).json({ success: true, message: 'Subscription deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Calculate Expiration Date - No changes needed
const calculateExpirationDate = async (subscriptionId) => {
    try {
        const subscription = await Subscription.findById(subscriptionId);
        if (!subscription) {
            return new Date();
        }
        let expirationDate = new Date();
        if (subscription.durationUnit === "months") {
            expirationDate.setMonth(expirationDate.getMonth() + subscription.duration);
        } else if (subscription.durationUnit === "days") {
            expirationDate.setDate(expirationDate.getDate() + subscription.duration);
        } else if (subscription.durationUnit === "years") {
            expirationDate.setFullYear(expirationDate.getFullYear() + subscription.duration);
        }
        return expirationDate;
    } catch (err) {
        console.log(err);
        return new Date();
    }
};

// Assign Subscription — ADD to student's subscriptions array (no replacement)
const assignSubscriptionToStudent = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { subscriptionId } = req.body;

        if (!subscriptionId || subscriptionId === 'none') {
            return res.status(400).json({ success: false, message: 'No subscription selected' });
        }

        const user = await User.findById(studentId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if student already has this subscription active
        const alreadyHas = user.subscriptions.some(
            s => s.subscriptionId?.toString() === subscriptionId && s.active
        );
        if (alreadyHas) {
            return res.status(400).json({ success: false, message: 'Student already has this subscription active' });
        }

        const newExpirationDate = await calculateExpirationDate(subscriptionId);

        user.subscriptions.push({
            subscriptionId: subscriptionId,
            action: 'assigned',
            date: new Date(),
            expirationDate: newExpirationDate,
            active: true,
        });

        await user.save();

        res.status(200).json({ success: true, message: 'Subscription added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error assigning subscription', error });
    }
};

// Remove a specific subscription from student
const removeSubscriptionFromStudent = async (req, res) => {
    try {
        const { studentId, subscriptionEntryId } = req.params;

        const user = await User.findById(studentId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        user.subscriptions = user.subscriptions.filter(
            s => s._id.toString() !== subscriptionEntryId
        );

        await user.save();

        res.status(200).json({ success: true, message: 'Subscription removed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error removing subscription', error });
    }
};

// Get Student Subscriptions - No changes needed for handling the populated subscription details
const getStudentSubscriptions = async (req, res) => {
    try {
        const student = await User.findById(req.params.studentId).populate('subscriptions.subscriptionId', 'name duration durationUnit categories price isDefault image testSessions');
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        res.status(200).json({ success: true, subscriptions: student.subscriptions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Automatic Expiration Check - No changes needed
const checkAndExpireSubscriptions = async () => {
    try {
        const users = await User.find({ 'subscriptions.active': true });
        const now = new Date();

        for (const user of users) {
            if (user.subscriptions && user.subscriptions.length > 0) {
                const subscription = user.subscriptions[0];
                if (subscription.expirationDate && subscription.expirationDate < now) {
                    subscription.active = false;
                    const defaultSubscription = await Subscription.findOne({ isDefault: true });
                    if (defaultSubscription) {
                        user.subscriptions = [{
                            subscriptionId: defaultSubscription._id,
                            action: 'default_assigned',
                            date: new Date(),
                            expirationDate: await calculateExpirationDate(defaultSubscription._id),
                            active: true,
                        }];
                    } else {
                        user.subscriptions = [];
                    }
                    await user.save();
                }
            }
        }
    } catch (error) {
        console.error('Error checking and expiring subscriptions:', error);
    }
};

// Add Test Session to Subscription - No changes needed as the schema handles an array of test session IDs
const addTestSessionToSubscription = async (req, res) => {
    try {
        const { subscriptionId, testSessionId } = req.params;
        const subscription = await Subscription.findByIdAndUpdate(
            subscriptionId,
            { $addToSet: { testSessions: testSessionId } },
            { new: true }
        ).populate('testSessions', 'name');

        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found' });
        }
        res.status(200).json({ success: true, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Remove Test Session from Subscription - No changes needed as the schema handles an array of test session IDs
const removeTestSessionFromSubscription = async (req, res) => {
    try {
        const { subscriptionId, testSessionId } = req.params;
        const subscription = await Subscription.findByIdAndUpdate(
            subscriptionId,
            { $pull: { testSessions: testSessionId } },
            { new: true }
        ).populate('testSessions', 'name');

        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found' });
        }
        res.status(200).json({ success: true, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createSubscription,
    getAllSubscriptions,
    getSubscriptionById,
    updateSubscription,
    deleteSubscription,
    assignSubscriptionToStudent,
    getStudentSubscriptions,
    checkAndExpireSubscriptions,
    calculateExpirationDate,
    addTestSessionToSubscription,
    removeTestSessionFromSubscription,
    removeSubscriptionFromStudent
};