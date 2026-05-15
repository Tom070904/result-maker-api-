const express = require('express');
const router = express.Router();
const { downloadReport } = require('../controllers/report.controller');
const { protect } = require('../middleware/auth');

router.get('/download/:resultId', protect, downloadReport);

module.exports = router;