const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const { createFlashcardChapter, getAllFlashcardChapters, updateFlashcardChapter, deleteFlashcardChapter } = require("../Controllers/FlashcardChapterController");

const router = express.Router();

router.post("/create", requireSingIn, isAdmin, createFlashcardChapter);
router.get("/get-all", getAllFlashcardChapters);
router.put("/update/:id", requireSingIn, isAdmin, updateFlashcardChapter);
router.delete("/delete/:id", requireSingIn, isAdmin, deleteFlashcardChapter);

module.exports = router;
