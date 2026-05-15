const Subject = require('../models/Subject');
const Class = require('../models/Class');

const createSubject = async (req, res) => {
  try {
    const { name, level, stream } = req.body;

    const subject = await Subject.create({
      name,
      level,
      stream: level === 'SSS' ? stream : null
    });

    const classQuery = { level };
    if (level === 'SSS' && subject.stream) {
      classQuery.stream = subject.stream;
    }
    await Class.updateMany(classQuery, { $push: { subjects: subject._id } });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: subject
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSubjectsByLevel = async (req, res) => {
  try {
    const { level } = req.params;
    const subjects = await Subject.find({ level });
    res.json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { name, level, stream } = req.body;
    const updated = await Subject.findByIdAndUpdate(
      req.params.id,
      { name, level, stream: level === 'SSS' ? stream : null },
      { new: true }
    );

    await Class.updateMany({}, { $pull: { subjects: updated._id } });

    const classQuery = { level: updated.level };
    if (updated.level === 'SSS' && updated.stream) {
      classQuery.stream = updated.stream;
    }
    await Class.updateMany(classQuery, { $push: { subjects: updated._id } });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    await Class.updateMany({}, { $pull: { subjects: req.params.id } });
    res.json({ success: true, message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createSubject, getSubjectsByLevel, updateSubject, deleteSubject, getAllSubjects };