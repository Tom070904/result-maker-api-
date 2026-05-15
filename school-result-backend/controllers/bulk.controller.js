const ExcelJS = require('exceljs');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const Result = require('../models/Result');
const Class = require('../models/Class');
const { calculateGrade } = require('../utils/calculateGrade');
const { uploadToCloudinary } = require('../middleware/upload'); // if needed later

const bulkUploadScores = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No Excel file uploaded' });
    }

    const user = req.user;
    const { classId, term, academicYear } = req.body;

    // Verify class and teacher permission
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (user.role === 'teacher' && classData.teacher?.toString() !== user.id) {
      return res.status(403).json({ message: 'You are not assigned to this class' });
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);

    const worksheet = workbook.worksheets[0];
    const rows = worksheet.getSheetValues().slice(1); // skip header

    const results = [];
    const errors = [];

    for (const row of rows) {
      if (!row || row.length < 4) continue;

      const [admissionNumber, subjectName, caScore, examScore] = row;

      try {
        // Find student
        const student = await Student.findOne({ admissionNumber, classId });
        if (!student) {
          errors.push(`Student with admission number ${admissionNumber} not found`);
          continue;
        }

        // Find subject
        const subject = await Subject.findOne({ 
          name: subjectName, 
          level: classData.level 
        });
        if (!subject) {
          errors.push(`Subject "${subjectName}" not found for level ${classData.level}`);
          continue;
        }

        const ca = parseFloat(caScore) || 0;
        const exam = parseFloat(examScore) || 0;
        const total = ca + exam;
        const { grade, remark } = calculateGrade(total);

        // Find or create result
        let result = await Result.findOne({
          studentId: student._id,
          classId: classData._id,
          term,
          academicYear
        });

        if (!result) {
          result = new Result({
            studentId: student._id,
            classId: classData._id,
            term,
            academicYear,
            scores: [],
            status: 'submitted'
          });
        }

        // Update or add score
        const existingScoreIndex = result.scores.findIndex(
          s => s.subjectId.toString() === subject._id.toString()
        );

        if (existingScoreIndex > -1) {
          result.scores[existingScoreIndex] = {
            subjectId: subject._id,
            caScore: ca,
            examScore: exam,
            total,
            grade,
            remark
          };
        } else {
          result.scores.push({
            subjectId: subject._id,
            caScore: ca,
            examScore: exam,
            total,
            grade,
            remark
          });
        }

        // Recalculate total and average
        const totalScore = result.scores.reduce((sum, s) => sum + s.total, 0);
        result.totalScore = totalScore;
        result.average = totalScore / result.scores.length;

        await result.save();
        results.push({ student: student.fullName, subject: subjectName });
      } catch (err) {
        errors.push(`Error processing row: ${err.message}`);
      }
    }

    res.json({
      success: true,
      message: 'Bulk upload completed',
      processed: results.length,
      errors: errors.length > 0 ? errors : undefined,
      data: results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { bulkUploadScores };