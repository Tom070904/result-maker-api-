const express = require('express');
const router = express.Router();
const { createStudent, getStudentsByClass, updateStudent, deleteStudent } = require('../controllers/student.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, createStudent);
router.get('/class/:classId', protect, getStudentsByClass);
router.put('/:id', protect, adminOnly, updateStudent);
router.delete('/:id', protect, adminOnly, deleteStudent);

module.exports = router;