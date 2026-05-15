const { generateReportPDF } = require('../services/report.service');
const Result = require('../models/Result');

const downloadReport = async (req, res) => {
  try {
    const { resultId } = req.params;

    // Only allow download if result is approved (or admin)
    const result = await Result.findById(resultId);
    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    if (result.status !== 'approved' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Result must be approved by admin before printing' });
    }

    const { pdfBuffer, fileName } = await generateReportPDF(resultId);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { downloadReport };