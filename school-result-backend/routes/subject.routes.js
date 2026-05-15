const express = require('express');
const router = express.Router();
const { createSubject, getSubjectsByLevel, updateSubject, deleteSubject, getAllSubjects } = require('../controllers/subject.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, adminOnly, createSubject);
router.get('/level/:level', protect, getSubjectsByLevel);
router.get('/', protect, getAllSubjects);
router.put('/:id', protect, adminOnly, updateSubject);
router.delete('/:id', protect, adminOnly, deleteSubject);

module.exports = router;