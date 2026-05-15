const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  level: { 
    type: String, 
    enum: ['Nursery', 'Primary', 'JSS', 'SSS'], 
    required: true 
  },
  // For SSS differentiation
  stream: { 
    type: String, 
    enum: ['Art', 'Commercial', 'Science', null], 
    default: null 
  }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);