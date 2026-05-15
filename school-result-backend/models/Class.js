const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  }, // e.g., "Nursery 1", "Primary 3", "JSS 2", "SSS 1 Science"
  
  level: { 
    type: String, 
    enum: ['Nursery', 'Primary', 'JSS', 'SSS'], 
    required: true 
  },
  
  // For SSS only
  stream: { 
    type: String, 
    enum: ['Art', 'Commercial', 'Science', null], 
    default: null 
  },
  
  // Admin assigns teacher(s) to this class
  teacher: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  academicYear: { type: String, required: true }, // e.g., "2025/2026"
  term: { 
    type: String, 
    enum: ['First', 'Second', 'Third'], 
    required: true 
  },
  
  subjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject'
  }]
}, { timestamps: true });

// Virtual to generate full class display name
classSchema.virtual('fullName').get(function() {
  if (this.level === 'SSS' && this.stream) {
    return `${this.level} ${this.stream} ${this.name}`;
  }
  return `${this.level} ${this.name}`;
});

module.exports = mongoose.model('Class', classSchema);