const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  classId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Class', 
    required: true 
  },
  
  term: { type: String, enum: ['First', 'Second', 'Third'], required: true },
  academicYear: { type: String, required: true },
  
  scores: [{
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    caScore: { type: Number, min: 0, max: 40 },   // 40%
    examScore: { type: Number, min: 0, max: 60 }, // 60%
    total: { type: Number },
    grade: { type: String },
    remark: { type: String }
  }],
  
  totalScore: { type: Number },
  average: { type: Number },
  position: { type: Number },        // Class position (rank)
  
  teacherRemark: { type: String },
  teacherSignature: String,          // Cloudinary URL
  
  // Admin-only fields
  principalRemark: { type: String },
  nextTermBegins: { type: Date },
  principalSignature: String,        // Cloudinary URL
  schoolStamp: String,               // Cloudinary URL
  
  status: { 
    type: String, 
    enum: ['draft', 'submitted', 'approved', 'rejected'], 
    default: 'draft' 
  },
  
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Result', resultSchema);