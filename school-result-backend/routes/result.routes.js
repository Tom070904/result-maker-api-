const express = require('express');
const router = express.Router();
const { 
  submitScores, 
  getResultByStudent, 
  approveResult,
  getResultsByClass,
  updateResult,
  getTeacherClasses 
} = require('../controllers/result.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/submit', protect, submitScores);
router.get('/:studentId', protect, getResultByStudent);
router.put('/approve/:resultId', protect, adminOnly, approveResult);
router.get('/class/:classId', protect, getResultsByClass);
router.put('/:resultId', protect, updateResult);
router.get('/teacher/classes', protect, getTeacherClasses);

module.exports = router;