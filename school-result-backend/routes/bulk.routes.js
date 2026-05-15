const express = require('express');
const router = express.Router();
const { bulkUploadScores } = require('../controllers/bulk.controller');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.post('/upload-scores', protect, upload.single('file'), bulkUploadScores);

module.exports = router;