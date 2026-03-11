const express = require('express');
const router = express.Router();
const Course = require('../models/Course');

// GET /api/courses — List all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().sort({ title: 1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/courses — Create a new course (for seeding / admin)
router.post('/', async (req, res) => {
  try {
    const { title, code, description, instructor, credits, maxCapacity, schedule } = req.body;
    const course = new Course({ title, code, description, instructor, credits, maxCapacity, schedule });
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/courses/:id — Delete a course
router.delete('/:id', async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
