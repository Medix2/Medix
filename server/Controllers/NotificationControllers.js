const Notification = require('../Models/NotificationModel');
const User = require('../Models/UserModel');
const Subscription = require('../Models/SubscriptionModel'); 

// Controller action for admin to create notifications (supports multiple subscriptions)
exports.createNotification = async (req, res) => {
    try {
        const { subscriptions: subIds, subscription: singleSubId, message, heading } = req.body;
        const sender = req.user._id;

        // Support both single and multiple subscriptions
        const ids = subIds || (Array.isArray(singleSubId) ? singleSubId : [singleSubId]);

        if (!ids || ids.length === 0 || !ids[0]) {
            return res.status(400).json({ message: 'At least one subscription must be selected.' });
        }

        // Validate all subscriptions exist
        const existingSubs = await Subscription.find({ _id: { $in: ids } });
        if (existingSubs.length !== ids.length) {
            return res.status(400).json({ message: 'One or more subscriptions not found.' });
        }

        // Create one notification per subscription
        const notifications = await Notification.insertMany(
            ids.map(subId => ({
                sender,
                subscription: subId,
                heading: heading || '',
                message,
            }))
        );

        res.status(201).json({
            message: `Notification sent to ${notifications.length} subscription(s) successfully.`,
            notifications,
        });
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({ message: 'Failed to create notification.' });
    }
};

// Controller action for student to get their notifications
// exports.getNotificationsForStudent = async (req, res) => {
//     try {
//         const studentId = req.user._id;

//         // Find the student to get their assigned subscription
//         const student = await User.findById(studentId).populate('assignedSubscription');

//         if (!student || !student.assignedSubscription) {
//             return res.status(200).json({ message: 'No subscription assigned, hence no notifications.' });
//         }

//         const notifications = await Notification.find({ subscription: student.assignedSubscription._id })
//             .sort({ createdAt: -1 });

//         res.status(200).json({ notifications });
//     } catch (error) {
//         console.error('Error fetching notifications for student:', error);
//         res.status(500).json({ message: 'Failed to fetch notifications.' });
//     }
// };

// In your NotificationControllers.js
exports.getNotificationsForStudent = async (req, res) => {
    try {
      const studentId = req.user._id;
  
      // Find the student and populate their subscriptions.subscriptionId
      const student = await User.findById(studentId).populate('subscriptions.subscriptionId');
  
      if (!student || !student.subscriptions || student.subscriptions.length === 0) {
        return res.status(200).json({ success: true, notifications: [] });
      }
  
      // Extract the subscription IDs from the populated array
      const studentSubscriptionIds = student.subscriptions
        .filter(sub => sub.active) // Optionally filter for active subscriptions
        .map(sub => sub.subscriptionId._id);
  
      // Find notifications targeted to any of the student's active subscriptions
      const notifications = await Notification.find({ subscription: { $in: studentSubscriptionIds } })
        .sort({ createdAt: -1 })
        .populate('subscription', 'name'); // Optionally populate subscription details
  
      res.status(200).json({ success: true, notifications });
  
    } catch (error) {
      console.error('Error fetching notifications for student:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
    }
  };

// Controller action for admin to update an existing notification
exports.updateNotification = async (req, res) => {
    try {
        const { message, heading, subscription: subscriptionId } = req.body;
        const notificationId = req.params.id;

        const existingNotification = await Notification.findById(notificationId);
        if (!existingNotification) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        if (subscriptionId) {
            const existingSubscription = await Subscription.findById(subscriptionId);
            if (!existingSubscription) {
                return res.status(400).json({ message: 'Subscription not found.' });
            }
            existingNotification.subscription = subscriptionId;
        }

        if (heading !== undefined) existingNotification.heading = heading;
        existingNotification.message = message;
        const updatedNotification = await existingNotification.save();

        res.status(200).json({
            message: 'Notification updated successfully.',
            notification: updatedNotification,
        });
    } catch (error) {
        console.error('Error updating notification:', error);
        res.status(500).json({ message: 'Failed to update notification.' });
    }
};

// Controller action for admin to delete a notification
exports.deleteNotification = async (req, res) => {
    try {
        const notificationId = req.params.id;

        const deletedNotification = await Notification.findByIdAndDelete(notificationId);

        if (!deletedNotification) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        res.status(200).json({ message: 'Notification deleted successfully.' });
    } catch (error) {
        console.error('Error deleting notification:', error);
        res.status(500).json({ message: 'Failed to delete notification.' });
    }
};

exports.getAllNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find()
            // .populate('sender', 'name') 
            .populate({
                path: 'sender',
                select: 'name', 
                model: 'users' 
            })
            .populate('subscription', 'name') 
            .sort({ createdAt: -1 });
        res.status(200).json(notifications);
    } catch (error) {
        console.error('Error fetching all notifications:', error);
        res.status(500).json({ message: 'Failed to fetch notifications.' });
    }
};