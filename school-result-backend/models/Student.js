const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  admissionNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  fullName: { 
    type: String, 
    required: true 
  },
  sex: { 
    type: String, 
    enum: ['Male', 'Female'], 
    required: true 
  },
  dateOfBirth: { 
    type: Date 
  },
  classId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Class', 
    required: true 
  },

  /* position: {
    type: String

  } */

}, { 
  timestamps: true 
});

module.exports = mongoose.model('Student', studentSchema);