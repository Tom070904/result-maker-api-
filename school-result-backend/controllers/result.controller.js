const Result = require('../models/Result');
const Student = require('../models/Student');
const Class = require('../models/Class');
const { calculateGrade, calculateRemark } = require('../utils/calculateGrade');

const submitScores = async (req, res) => {
  try {
    const { studentId, scores, teacherRemark } = req.body;
    const user = req.user;

    const student = await Student.findById(studentId).populate('classId');
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const classData = student.classId;

    // Authorization check
    if (user.role === 'teacher' && classData.teacher?.toString() !== user.id) {
      return res.status(403).json({ message: 'You are not assigned to this class' });
    }

    // Process new scores
    let totalScore = 0;
    const processedScores = scores.map(score => {
      const ca = score.caScore || 0;
      const exam = score.examScore || 0;
      const total = ca + exam;
      const { grade, remark } = calculateGrade(total);

      totalScore += total;

      return {
        subjectId: score.subjectId,
        caScore: ca,
        examScore: exam,
        total,
        grade,
        remark
      };
    });

    const average = totalScore / processedScores.length;

    // Find existing result or create new one
    let result = await Result.findOne({
      studentId,
      classId: classData._id,
      term: classData.term,
      academicYear: classData.academicYear
    });

    if (result) {
      // === FIXED: Merge new scores instead of replacing ===
      processedScores.forEach(newScore => {
        const existingIndex = result.scores.findIndex(
          s => s.subjectId.toString() === newScore.subjectId.toString()
        );

        if (existingIndex > -1) {
          // Update existing subject
          result.scores[existingIndex] = newScore;
        } else {
          // Add new subject
          result.scores.push(newScore);
        }
      });

      // Recalculate total and average
      result.totalScore = result.scores.reduce((sum, s) => sum + s.total, 0);
      result.average = result.totalScore / result.scores.length;
      result.teacherRemark = teacherRemark || result.teacherRemark;
      result.status = user.role === 'teacher' ? 'submitted' : 'approved';
    } else {
      // First time submitting for this student
      result = new Result({
        studentId,
        classId: classData._id,
        term: classData.term,
        academicYear: classData.academicYear,
        scores: processedScores,
        totalScore,
        average,
        teacherRemark: teacherRemark || calculateRemark(average),
        status: user.role === 'teacher' ? 'submitted' : 'approved'
      });
    }

    await result.save();

    const populatedResult = await Result.findById(result._id)
      .populate('studentId', 'admissionNumber fullName sex')
      .populate('classId', 'name level stream')
      .populate('scores.subjectId', 'name');

    res.json({
      success: true,
      message: 'Scores saved successfully (multiple subjects supported)',
      data: populatedResult
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getResultByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const result = await Result.findOne({ studentId })
      .populate('studentId', 'admissionNumber fullName sex')
      .populate('classId', 'name level stream')
      .populate('scores.subjectId', 'name')
      .populate('approvedBy', 'fullName');

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveResult = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can approve results' });
    }

    const { resultId } = req.params;
    const { principalRemark, nextTermBegins } = req.body;

    const result = await Result.findByIdAndUpdate(
      resultId,
      {
        status: 'approved',
        approvedBy: req.user.id,
        principalRemark,
        nextTermBegins
      },
      { new: true }
    ).populate('studentId classId scores.subjectId');

    res.json({
      success: true,
      message: 'Result approved successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// === NEW FUNCTIONS ===

const getResultsByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { term, academicYear } = req.query;

    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Teachers can only see their assigned classes
    if (req.user.role === 'teacher' && classData.teacher?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not assigned to this class' });
    }

    let query = { classId };
    if (term) query.term = term;
    if (academicYear) query.academicYear = academicYear;

    const results = await Result.find(query)
      .populate('studentId', 'admissionNumber fullName sex')
      .populate('scores.subjectId', 'name')
      .populate('approvedBy', 'fullName');

    // Calculate positions
    const resultsWithPosition = calculateClassPosition(results);

    res.json({
      success: true,
      class: classData,
      data: resultsWithPosition
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateResult = async (req, res) => {
  try {
    const { resultId } = req.params;
    const updateData = req.body;

    const result = await Result.findById(resultId)
      .populate('classId');

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    // Teachers can only update their own class results
    if (req.user.role === 'teacher' && result.classId.teacher?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Admin can update anything
    Object.assign(result, updateData);
    await result.save();

    const updated = await Result.findById(resultId)
      .populate('studentId')
      .populate('scores.subjectId');

    res.json({
      success: true,
      message: 'Result updated successfully',
      data: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTeacherClasses = async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Teacher only' });
    }

    const user = await User.findById(req.user.id).populate({
      path: 'assignedClasses',
      populate: { path: 'teacher', select: 'fullName' }
    });

    res.json({
      success: true,
      classes: user.assignedClasses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  submitScores, 
  getResultByStudent, 
  approveResult,
  getResultsByClass,      // ← new
  updateResult,           // ← new
  getTeacherClasses       // ← new
};
