// Import dependencies
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
//Initialize express app
const app = express();
app.use(express.json());
// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI ||
"mongodb://localhost:27017/educationdb")
.then(() => console.log("✅ MongoDB connected successfully"))
.catch(err => console.log("❌ Connection Error:",
err.message));
//Define Schemas
const { Schema } = mongoose;
// Student Schema
const studentSchema = new Schema({
name: String,
rollNumber: String,
courses: [{ type: Schema.Types.ObjectId, ref: "Course" }] //many courses per student
});

// Course Schema
const courseSchema = new Schema({
title: String,
code: String,
students: [{ type: Schema.Types.ObjectId, ref: "Student" }]
// many students per course
});
// Create Models
const Student = mongoose.model("Student", studentSchema);
const Course = mongoose.model("Course", courseSchema);
// ROUTES
// Create a Student
app.post("/students", async (req, res) => {
try {
const student = await Student.create(req.body);
res.json(student);
} catch (err) {
res.status(500).json({ error: err.message });
}
});
//Create a Course
app.post("/courses", async (req, res) => {
try {
const course = await Course.create(req.body);
res.json(course);
} catch (err) {
res.status(500).json({ error: err.message });
}
});
// Enroll a Student in a Course (update both sides)
app.post("/enroll", async (req, res) => {
try {
const { studentId, courseId } = req.body;

// Add course to student's list
await Student.findByIdAndUpdate(studentId, { $push: {
courses: courseId } });
// Add student to course's list
await Course.findByIdAndUpdate(courseId, { $push: {
students: studentId } });
res.json({ message: "✅ Student enrolled successfully!"
});
} catch (err) {
res.status(500).json({ error: err.message });
}
});
// Get All Courses of a Student
app.get("/students/:id/courses", async (req, res) => {
const student = await
Student.findById(req.params.id).populate("courses");
res.json(student);
});
//Get All Students Enrolled in a Course
app.get("/courses/:id/students", async (req, res) => {
const course = await
Course.findById(req.params.id).populate("students");
res.json(course);
});
//Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on
http://localhost:${PORT}`));