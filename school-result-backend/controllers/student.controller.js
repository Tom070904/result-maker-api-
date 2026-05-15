const Student = require('../models/Student');
const Class = require('../models/Class');

const createStudent = async (req, res) => {
  try {
    const { admissionNumber, fullName, sex, dateOfBirth, classId } = req.body;

    const classExists = await Class.findById(classId);
    if (!classExists) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const studentExists = await Class.findOne({fullName: Student.fullName});
    if (studentExists) {
      return res.status(404).json({ message: 'Student exists' });
    }

    const student = await Student.create({
      admissionNumber,
      fullName,
      sex,
      dateOfBirth,
      classId
    });

    const populatedStudent = await Student.findById(student._id)
      .populate('classId', 'name level stream');

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: populatedStudent
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
const getstudentbyid = async (req, res) => {
  try {
    const {fullname} = req.body;
    if (name)
  } catch(err)
  } 
*/

const getStudentsByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const students = await Student.find({ classId })
      .populate('classId', 'name level stream');

    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { admissionNumber, fullName, sex, dateOfBirth, classId } = req.body;
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { admissionNumber, fullName, sex, dateOfBirth, classId },
      { new: true }
    ).populate('classId', 'name level stream');
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createStudent, getStudentsByClass, updateStudent, deleteStudent };