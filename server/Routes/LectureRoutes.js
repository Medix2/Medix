const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const {
    createLecture,
    getAllLectures,
    getLectureById,
    updateLecture,
    deleteLecture 
} = require("../Controllers/LectureControllers");

const route = express.Router();

// Creating Lecture 
route.post("/create-Lecture", requireSingIn, isAdmin,  createLecture);

// Get all  Lectures 
route.get("/get-Lecture", getAllLectures);

// Get Single Lecture
route.get("/single-Lecture/:id", getLectureById);

//  Update Study Lecture
route.put("/update-Lecture/:id", requireSingIn, isAdmin , updateLecture);

// Delete Lecture
route.delete("/delete-Lecture/:id",  requireSingIn, isAdmin, deleteLecture); 

module.exports = route;
