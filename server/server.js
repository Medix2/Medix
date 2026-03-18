const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const cors = require("cors");
const compression = require("compression");
const connectDb = require("./Config/db");
const authRoutes = require("./Routes/AuthRoutes");
const SubjectRoutes = require("./Routes/SubjectRoutes");
const ChapterRoutes = require("./Routes/ChapterRoutes");
const TopicRoutes = require("./Routes/TopicRoutes");
const McqRoutes = require("./Routes/McqRoutes");
const StudyMaterialRoutes = require("./Routes/StudyMaterialRoutes");
const CategoryRoutes = require("./Routes/CategoryRoutes");
const SubscriptionRoutes = require("./Routes/SubscriptionRoutes");
const path = require('path');
const BannerRoutes = require("./Routes/BannerRoutes")
const BulkImportRoutes = require('./Routes/BulkImportRoutes')
const AttemptRoutes = require("./Routes/AttemptRoutes")
const TestSessionRoutes = require("./Routes/TestSessionRoutes")
const TestRoutes = require("./Routes/TestRoutes")
const QuizRoutes = require("./Routes/QuizRoutes")
const NotificationRoutes = require("./Routes/NotificationRoutes")
const LectureRoutes = require("./Routes/LectureRoutes")
const LeaderboardRoutes = require("./Routes/LeaderboardRoutes")
const BrandingRoutes = require("./Routes/BrandingRoutes")
const PasswordResetRoutes = require("./Routes/PasswordResetRoutes")
const TargetGoalRoutes = require("./Routes/TargetGoalRoutes")
const FlashcardRoutes = require("./Routes/FlashcardRoutes")
const FlashcardCategoryRoutes = require("./Routes/FlashcardCategoryRoutes")
const SavedQuestionRoutes = require("./Routes/SavedQuestionRoutes")
const ReportedQuestionRoutes = require("./Routes/ReportedQuestionRoutes")
const MuqablaRoutes = require("./Routes/MuqablaRoutes")
const MessageRoutes = require("./Routes/MessageRoutes")
const UpdateRoutes = require("./Routes/UpdateRoutes")
const GuestSettingsRoutes = require("./Routes/GuestSettingsRoutes")
const FlashcardSubjectRoutes = require("./Routes/FlashcardSubjectRoutes")
const FlashcardChapterRoutes = require("./Routes/FlashcardChapterRoutes")
const FlashcardTopicRoutes = require("./Routes/FlashcardTopicRoutes")
const PromoCodeRoutes = require("./Routes/PromoCodeRoutes")
const SiteSettingsRoutes = require("./Routes/SiteSettingsRoutes")
const DashboardRoutes = require("./Routes/DashboardRoutes")
const PromoMailRoutes = require("./Routes/PromoMailRoutes")
const { initMuqablaSocket } = require('./Socket/MuqablaSocket');
require('./Utils/SubscriptionExpiration');


// database config
connectDb();

//rest object
const app = express();

const _dirname = path.resolve();

//midwares
// app.use(express.json());
app.use(express.json({ limit: '2mb' }));

// ✅ Performance optimizations
app.use(compression({
  // Compress all responses
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  // Compression level (0-9, higher = better compression but slower)
  level: 6,
  // Only compress responses larger than this (bytes)
  threshold: 1024,
  // Compression window size
  windowBits: 15,
  // Memory level (1-9, higher = more memory but better compression)
  memLevel: 8
}));

app.use(cors());
app.use(cors({
  origin: "http://localhost:3000",
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true
}));

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/subject", SubjectRoutes);
app.use("/api/v1/chapter", ChapterRoutes);
app.use("/api/v1/topic", TopicRoutes);
app.use("/api/v1/mcqs", McqRoutes);
app.use("/api/v1/material", StudyMaterialRoutes);
app.use("/api/v1/category", CategoryRoutes);
app.use("/api/v1/subscription", SubscriptionRoutes);
app.use('/api/v1/banner', BannerRoutes);
app.use('/api/v1/bulk-import', BulkImportRoutes);
app.use('/api/v1/attempts', AttemptRoutes);
app.use('/api/v1/test-session', TestSessionRoutes);
app.use('/api/v1/test', TestRoutes);
app.use('/api/v1/quiz', QuizRoutes);
app.use('/api/v1/notification', NotificationRoutes);
app.use('/api/v1/lecture', LectureRoutes);
app.use('/api/v1/leaderboard', LeaderboardRoutes);
app.use('/api/v1/branding', BrandingRoutes);
app.use('/api/v1/password-reset', PasswordResetRoutes);
app.use('/api/v1/target-goal', TargetGoalRoutes);
app.use('/api/v1/flashcard', FlashcardRoutes);
app.use('/api/v1/flashcard-category', FlashcardCategoryRoutes);
app.use('/api/v1/saved-questions', SavedQuestionRoutes);
app.use('/api/v1/reported-questions', ReportedQuestionRoutes);
app.use('/api/v1/muqabla', MuqablaRoutes);
app.use('/api/v1/messages', MessageRoutes);
app.use('/api/v1/updates', UpdateRoutes);
app.use('/api/v1/guest', GuestSettingsRoutes);
app.use('/api/v1/flashcard-subject', FlashcardSubjectRoutes);
app.use('/api/v1/flashcard-chapter', FlashcardChapterRoutes);
app.use('/api/v1/flashcard-topic', FlashcardTopicRoutes);
app.use('/api/v1/promo-code', PromoCodeRoutes);
app.use('/api/v1/site-settings', SiteSettingsRoutes);
app.use('/api/v1/dashboard', DashboardRoutes);
app.use('/api/v1/promo-mail', PromoMailRoutes);


// Serve static files from the 'client/build' directory
// app.use(express.static(path.join(_dirname, "/client/build")));

//rest api
app.get("/", (req, res) => {
  res.send("<h1>MEDIX PREP POINT</h1>");
});

// Catch-all route to serve index.html
// app.get('*', (req, res) => {
//   res.sendFile(path.resolve(_dirname, "client", "build", "index.html"));
// });

//port
const PORT = process.env.PORT;
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Initialize Muqabla real-time socket handler
initMuqablaSocket(io);

server.listen(PORT, () => {
  console.log(`Server started successfully at port ${PORT}`);
});