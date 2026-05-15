const Class = require('../models/Class');
const User = require('../models/User');
const Subject = require('../models/Subject');

const createClass = async (req, res) => {
  try {
    const { name, level, stream, academicYear, term, teacherId } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can create classes' });
    }

    const query = { level };
    if (level === 'SSS') {
      query.stream = { $in: [stream, null, ''] };
    }
    const matchingSubjects = await Subject.find(query);
    const subjectIds = matchingSubjects.map(s => s._id);

    const newClass = await Class.create({
      name,
      level,
      stream: level === 'SSS' ? stream : null,
      academicYear,
      term,
      teacher: teacherId || null,
      subjects: subjectIds
    });

    // If teacher assigned, update teacher's assignedClasses
    if (teacherId) {
      await User.findByIdAndUpdate(teacherId, {
        $push: { assignedClasses: newClass._id }
      });
    }

    const populated = await Class.findById(newClass._id)
      .populate('teacher', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: populated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('teacher', 'fullName email')
      .populate('subjects', 'name');

    res.json({ success: true, data: classes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignTeacherToClass = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can assign teachers' });
    }

    const { classId, teacherId } = req.body;

    const updatedClass = await Class.findByIdAndUpdate(
      classId,
      { teacher: teacherId },
      { new: true }
    ).populate('teacher', 'fullName email');

    if (teacherId) {
      await User.findByIdAndUpdate(teacherId, {
        $addToSet: { assignedClasses: classId }
      });
    }

    res.json({
      success: true,
      message: 'Teacher assigned to class successfully',
      data: updatedClass
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateClass = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Only admin can update classes' });
    const { name, level, stream, academicYear, term, teacherId } = req.body;
    
    const query = { level };
    if (level === 'SSS') {
      query.stream = { $in: [stream, null, ''] };
    }
    const matchingSubjects = await Subject.find(query);
    const subjectIds = matchingSubjects.map(s => s._id);

    const updated = await Class.findByIdAndUpdate(
      req.params.id, 
      { name, level, stream: level === 'SSS' ? stream : null, academicYear, term, teacher: teacherId || null, subjects: subjectIds },
      { new: true }
    ).populate('teacher', 'fullName email');
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteClass = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Only admin can delete classes' });
    await Class.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Class deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createClass, getAllClasses, assignTeacherToClass, updateClass, deleteClass };