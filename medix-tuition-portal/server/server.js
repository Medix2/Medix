const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const cors = require("cors");
const compression = require("compression");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const connectDb = require("./Config/db");
const LiveClass = require("./Models/LiveClassModel");

// Route imports
const AuthRoutes = require("./Routes/AuthRoutes");
const TeacherRoutes = require("./Routes/TeacherRoutes");
const BookingRoutes = require("./Routes/BookingRoutes");
const ReviewRoutes = require("./Routes/ReviewRoutes");
const AdminRoutes = require("./Routes/AdminRoutes");
const SubjectRoutes = require("./Routes/SubjectRoutes");
const ClassRoutes = require("./Routes/ClassRoutes");
const LiveClassRoutes = require("./Routes/LiveClassRoutes");

// Database config
connectDb();

// App
const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
    },
});

// Middleware
app.use(express.json({ limit: "2mb" }));
app.use(compression({ level: 6, threshold: 1024 }));
app.use(cors({
    origin: "http://localhost:3000",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
}));

// Serve static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/teachers", TeacherRoutes);
app.use("/api/v1/bookings", BookingRoutes);
app.use("/api/v1/reviews", ReviewRoutes);
app.use("/api/v1/admin", AdminRoutes);
app.use("/api/v1/subjects", SubjectRoutes);
app.use("/api/v1/classes", ClassRoutes);
app.use("/api/v1/live-class", LiveClassRoutes);

// Root
app.get("/", (req, res) => {
    res.send("<h1>Medix Tuition Portal API</h1>");
});

// ─────────────────────────────────────────────
// Socket.IO — Live Class Signaling
// ─────────────────────────────────────────────
io.on("connection", (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join a live class room
    socket.on("join-room", async ({ roomId, userId, userName, userRole, peerId }) => {
        socket.join(roomId);
        socket.roomId = roomId;
        socket.userId = userId;
        socket.userName = userName;
        socket.peerId = peerId;

        console.log(`📚 ${userName} (${userRole}) joined room ${roomId} with peer ${peerId}`);

        // Update DB
        try {
            const liveClass = await LiveClass.findOne({ roomId });
            if (liveClass) {
                // Add participant if not already in
                const exists = liveClass.participants.some(p => p.userId?.toString() === userId);
                if (!exists) {
                    liveClass.participants.push({ userId, name: userName, role: userRole });
                }
                if (liveClass.status === "waiting") {
                    liveClass.status = "live";
                    liveClass.startedAt = new Date();
                }
                await liveClass.save();
            }
        } catch (err) { console.error("DB update error:", err); }

        // Notify others in the room about the new peer
        socket.to(roomId).emit("user-joined", {
            peerId,
            userId,
            userName,
            userRole,
            socketId: socket.id,
        });
    });

    // WebRTC signaling
    socket.on("signal", ({ to, signal }) => {
        io.to(to).emit("signal", { from: socket.id, signal });
    });

    // Chat message
    socket.on("chat-message", async ({ roomId, message, senderName, senderId }) => {
        const chatMsg = { sender: senderId, senderName, message, timestamp: new Date() };

        // Broadcast to room
        io.to(roomId).emit("chat-message", chatMsg);

        // Save to DB
        try {
            await LiveClass.findOneAndUpdate(
                { roomId },
                { $push: { chatHistory: chatMsg } }
            );
        } catch (err) { /* skip */ }
    });

    // Whiteboard drawing
    socket.on("whiteboard-draw", ({ roomId, drawData }) => {
        socket.to(roomId).emit("whiteboard-draw", drawData);
    });

    // Whiteboard clear
    socket.on("whiteboard-clear", ({ roomId }) => {
        socket.to(roomId).emit("whiteboard-clear");
    });

    // Screen sharing started/stopped
    socket.on("screen-share-started", ({ roomId, peerId }) => {
        socket.to(roomId).emit("screen-share-started", { peerId, userName: socket.userName });
    });

    socket.on("screen-share-stopped", ({ roomId }) => {
        socket.to(roomId).emit("screen-share-stopped");
    });

    // End class (teacher)
    socket.on("end-class", ({ roomId }) => {
        io.to(roomId).emit("class-ended");
    });

    // Disconnect
    socket.on("disconnect", () => {
        if (socket.roomId) {
            socket.to(socket.roomId).emit("user-left", {
                peerId: socket.peerId,
                userId: socket.userId,
                userName: socket.userName,
            });
        }
        console.log(`❌ User disconnected: ${socket.id}`);
    });
});

// Start server
const PORT = process.env.PORT || 8081;
server.listen(PORT, () => {
    console.log(`Medix Tuition Portal Server started on port ${PORT}`);
});
