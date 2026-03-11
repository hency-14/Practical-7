const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const jwt = require('jsonwebtoken');

// Middleware: verify JWT token
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.student = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// POST /api/enrollments — Enroll in a course
router.post('/', authenticate, async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.student.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check capacity
    if (course.enrolled >= course.maxCapacity) {
      return res.status(400).json({ error: 'Course is full' });
    }

    // Check for duplicate enrollment
    const existing = await Enrollment.findOne({ student: studentId, course: courseId });
    if (existing) {
      return res.status(400).json({ error: 'You are already enrolled in this course' });
    }

    // Create enrollment and increment counter
    const enrollment = new Enrollment({ student: studentId, course: courseId });
    await enrollment.save();
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolled: 1 } });

    res.status(201).json({ message: 'Enrollment successful', enrollment });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/enrollments/me — Get my enrollments
router.get('/me', authenticate, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.student.id })
      .populate('course')
      .sort({ enrolledAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/enrollments/:id — Drop a course
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    // Verify that this enrollment belongs to the student
    if (enrollment.student.toString() !== req.student.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Enrollment.findByIdAndDelete(req.params.id);
    await Course.findByIdAndUpdate(enrollment.course, { $inc: { enrolled: -1 } });

    res.json({ message: 'Course dropped successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
