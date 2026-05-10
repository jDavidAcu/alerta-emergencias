const fs = require('fs');
const path = require('path');

/**
 * Load patient data from local JSON database
 * This simulates querying an insurance database
 */
const getPatientData = (patientId) => {
  try {
    const rawData = fs.readFileSync(path.join(__dirname, '../data/database.json'));
    const db = JSON.parse(rawData);
    
    // Find the patient by their Cédula (ID)
    const patient = db.patients.find(p => p.id === patientId);
    return patient || null;
  } catch (error) {
    console.error('Error reading patient database:', error);
    return null;
  }
};

/**
 * Check if policy is currently valid and paid
 */
const isPolicyValid = (patient) => {
  if (!patient) return false;
  
  // Check policy status
  if (patient.policy_status !== 'active') {
    return false;
  }
  
  // Check if payment is recent (within 30 days for demo purposes)
  const lastPaymentDate = new Date(patient.last_payment_date);
  const currentDate = new Date('2026-05-10'); // Using the context date
  const daysSincePayment = Math.floor((currentDate - lastPaymentDate) / (1000 * 60 * 60 * 24));
  
  return daysSincePayment <= 30;
};

/**
 * Check for pre-existence conflicts
 * Returns array of matching pre-existing conditions
 */
const checkPreExistenceConflict = (patient, reasonForAdmission) => {
  if (!patient || !patient.pre_existing_conditions || patient.pre_existing_conditions.length === 0) {
    return [];
  }
  
  const reasonLower = reasonForAdmission.toLowerCase();
  
  // Medical keyword mapping for better conflict detection
  const medicalKeywords = {
    'diabetes': ['diabetes', 'diabetic', 'hyperglycemic', 'glucose', 'glycemia'],
    'hypertension': ['hypertension', 'hypertensive', 'blood pressure', 'bp'],
    'asthma': ['asthma', 'asthmatic', 'respiratory', 'bronchial', 'wheez'],
    'heart': ['heart', 'cardiac', 'cardio', 'coronary', 'infarct'],
    'lung': ['lung', 'pulmonary', 'respiratory', 'bronch', 'pneum']
  };
  
  // Build a map of all keywords
  const allKeywords = {};
  Object.entries(medicalKeywords).forEach(([category, keywords]) => {
    keywords.forEach(kw => {
      allKeywords[kw] = category;
    });
  });
  
  const conflicts = patient.pre_existing_conditions.filter(condition => {
    const conditionLower = condition.toLowerCase();
    
    // Get the category for this condition
    let conditionCategory = null;
    for (const [keyword, category] of Object.entries(allKeywords)) {
      if (conditionLower.includes(keyword)) {
        conditionCategory = category;
        break;
      }
    }
    
    if (!conditionCategory) return false;
    
    // Check if any keyword from this category appears in the reason
    const categoryKeywords = medicalKeywords[conditionCategory] || [];
    return categoryKeywords.some(kw => reasonLower.includes(kw));
  });
  
  return conflicts;
};

module.exports = {
  getPatientData,
  isPolicyValid,
  checkPreExistenceConflict
};
