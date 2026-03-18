const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const { createFlashcardTopic, getAllFlashcardTopics, updateFlashcardTopic, deleteFlashcardTopic } = require("../Controllers/FlashcardTopicController");

const router = express.Router();

router.post("/create", requireSingIn, isAdmin, createFlashcardTopic);
router.get("/get-all", getAllFlashcardTopics);
router.put("/update/:id", requireSingIn, isAdmin, updateFlashcardTopic);
router.delete("/delete/:id", requireSingIn, isAdmin, deleteFlashcardTopic);

module.exports = router;
