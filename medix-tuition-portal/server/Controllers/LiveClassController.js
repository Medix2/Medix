const LiveClass = require("../Models/LiveClassModel");
const crypto = require("crypto");

// Create a live class (teacher)
const createLiveClass = async (req, res) => {
    try {
        const { subject, title, bookingId } = req.body;
        if (!subject) {
            return res.status(400).json({ success: false, message: "Subject is required" });
        }

        const roomId = `medix-${crypto.randomBytes(6).toString("hex")}`;

        const liveClass = await LiveClass.create({
            roomId,
            teacher: req.user._id,
            subject,
            title: title || `${subject} - Live Class`,
            booking: bookingId || null,
            status: "waiting",
            participants: [{
                userId: req.user._id,
                name: req.user.name,
                role: "teacher",
            }],
        });

        res.status(201).json({ success: true, message: "Live class created", liveClass });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error creating live class", error: error.message });
    }
};

// Get active/recent live classes for teacher
const getTeacherLiveClasses = async (req, res) => {
    try {
        const classes = await LiveClass.find({ teacher: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20);

        res.status(200).json({ success: true, classes });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching classes", error: error.message });
    }
};

// Get live class by roomId (for joining)
const getLiveClassByRoom = async (req, res) => {
    try {
        const liveClass = await LiveClass.findOne({ roomId: req.params.roomId })
            .populate("teacher", "name email photo")
            .populate("participants.userId", "name photo");

        if (!liveClass) {
            return res.status(404).json({ success: false, message: "Live class not found" });
        }
        if (liveClass.status === "ended") {
            return res.status(400).json({ success: false, message: "This class has ended" });
        }

        res.status(200).json({ success: true, liveClass });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching class", error: error.message });
    }
};

// End a live class (teacher)
const endLiveClass = async (req, res) => {
    try {
        const liveClass = await LiveClass.findOneAndUpdate(
            { roomId: req.params.roomId, teacher: req.user._id },
            { status: "ended", endedAt: new Date() },
            { new: true }
        );

        if (!liveClass) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        res.status(200).json({ success: true, message: "Class ended", liveClass });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error ending class", error: error.message });
    }
};

module.exports = {
    createLiveClass,
    getTeacherLiveClasses,
    getLiveClassByRoom,
    endLiveClass,
};
