const calculateGrade = (total) => {
  if (total >= 70) return { grade: 'A', remark: 'Excellent' };
  if (total >= 60) return { grade: 'B', remark: 'Very Good' };
  if (total >= 50) return { grade: 'C', remark: 'Good' };
  if (total >= 45) return { grade: 'D', remark: 'Fairly Good' };
  if (total >= 40) return { grade: 'E', remark: 'Fair' };
  return { grade: 'F', remark: 'Poor' };
};

const calculateRemark = (average) => {
  if (average >= 70) return 'Excellent Performance';
  if (average >= 60) return 'Very Good Performance';
  if (average >= 50) return 'Good Performance';
  if (average >= 45) return 'Fair Performance';
  return 'Work harder';
};

// Add this function at the bottom
const calculateClassPosition = (results) => {
  // Sort by totalScore descending
  const sorted = [...results].sort((a, b) => b.totalScore - a.totalScore);
  
  return sorted.map((result, index) => ({
    ...result,
    position: index + 1
  }));
};



module.exports = { calculateGrade, calculateRemark, calculateClassPosition };