const puppeteer = require('puppeteer-core');
const ejs = require('ejs');
const path = require('path');
const Result = require('../models/Result');

const generateReportPDF = async (resultId) => {
  try {
    const result = await Result.findById(resultId)
      .populate('studentId', 'fullName sex')
      .populate('classId', 'level name stream')
      .populate('scores.subjectId', 'name');

    if (!result) throw new Error('Result not found');

    // Dynamic Report Title based on level
    let reportTitle = '';
    switch (result.classId.level) {
      case 'Nursery':
        reportTitle = 'NURSERY SCHOOL REPORT SHEET';
        break;
      case 'Primary':
        reportTitle = 'PRIMARY SCHOOL REPORT SHEET';
        break;
      case 'JSS':
        reportTitle = 'JUNIOR SECONDARY SCHOOL REPORT SHEET';
        break;
      case 'SSS':
        reportTitle = 'SENIOR SECONDARY SCHOOL REPORT SHEET';
        break;
      default:
        reportTitle = 'SCHOOL REPORT SHEET';
    }

    const classInfo = result.classId.stream 
      ? `${result.classId.level} ${result.classId.stream} ${result.classId.name}`
      : `${result.classId.level} ${result.classId.name}`;

    const scores = result.scores.map(s => ({
      subjectName: s.subjectId ? s.subjectId.name : 'Unknown Subject',
      caScore: s.caScore || 0,
      examScore: s.examScore || 0,
      total: s.total || 0,
      grade: s.grade || '',
      remark: s.remark || ''
    }));

    // Render EJS template
    const templatePath = path.join(__dirname, '../templates/report.ejs');
    const html = await ejs.renderFile(templatePath, {
      reportTitle,
      student: result.studentId,
      classInfo,
      result,
      scores
    });

    // Launch using puppeteer-core + your existing Chrome
    const browser = await puppeteer.launch({
      executablePath: process.env.CHROME_PATH, // ← Change if your Chrome is installed elsewhere
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    await browser.close();

    return {
      pdfBuffer,
      fileName: `report_${result.studentId.admissionNumber}_${result.term || 'term'}.pdf`
    };
  } catch (error) {
    console.error('PDF Generation Error:', error);
    throw new Error(`PDF generation failed: ${error.message}`);
  }
};

module.exports = { generateReportPDF };