const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const { createFlashcardSubject, getAllFlashcardSubjects, updateFlashcardSubject, deleteFlashcardSubject } = require("../Controllers/FlashcardSubjectController");

const router = express.Router();

router.post("/create", requireSingIn, isAdmin, createFlashcardSubject);
router.get("/get-all", getAllFlashcardSubjects);
router.put("/update/:id", requireSingIn, isAdmin, updateFlashcardSubject);
router.delete("/delete/:id", requireSingIn, isAdmin, deleteFlashcardSubject);

module.exports = router;
