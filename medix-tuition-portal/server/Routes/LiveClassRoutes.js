const express = require("express");
const router = express.Router();
const {
    createLiveClass,
    getTeacherLiveClasses,
    getLiveClassByRoom,
    endLiveClass,
} = require("../Controllers/LiveClassController");
const { requireSignIn, isTeacher } = require("../Middlewares/AuthMiddleware");

// Teacher routes
router.post("/create", requireSignIn, isTeacher, createLiveClass);
router.get("/my-classes", requireSignIn, isTeacher, getTeacherLiveClasses);
router.put("/:roomId/end", requireSignIn, isTeacher, endLiveClass);

// Anyone authenticated can join
router.get("/room/:roomId", requireSignIn, getLiveClassByRoom);

module.exports = router;
