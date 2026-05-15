const express = require('express');
const router = express.Router();
const { createClass, getAllClasses, assignTeacherToClass, updateClass, deleteClass } = require('../controllers/class.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, adminOnly, createClass);
router.get('/', protect, getAllClasses);
router.post('/assign-teacher', protect, adminOnly, assignTeacherToClass);
router.put('/:id', protect, adminOnly, updateClass);
router.delete('/:id', protect, adminOnly, deleteClass);

module.exports = router;