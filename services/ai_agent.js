const insuranceRecords = require('../models/insurance_records');

/**
 * AI Agent that analyzes admission requests
 * Makes decisions based on insurance rules and patient history
 * 
 * Returns an object with:
 * - status: 'approved', 'flagged', or 'denied'
 * - reason: explanation for the decision
 * - severity: 'critical', 'high', or 'info'
 * - alerts: array of issues found
 */
const analyzeAdmission = async (patientId, reasonForAdmission) => {
  try {
    const patient = insuranceRecords.getPatientData(patientId);
    
    if (!patient) {
      return {
        status: 'denied',
        reason: 'Patient not found in insurance records',
        severity: 'critical',
        alerts: ['PATIENT_NOT_FOUND']
      };
    }
    
    const alerts = [];
    let status = 'approved';
    let severity = 'info';
    
    // Check 1: Policy validity
    const policyIsValid = insuranceRecords.isPolicyValid(patient);
    if (!policyIsValid) {
      alerts.push({
        type: 'POLICY_INVALID',
        message: `Policy ${patient.policy_number} is ${patient.policy_status || 'inactive'} or payment overdue`,
        severity: 'critical'
      });
      status = 'flagged';
      severity = 'critical';
    }
    
    // Check 2: Pre-existence conflict
    const conflictingConditions = insuranceRecords.checkPreExistenceConflict(patient, reasonForAdmission);
    if (conflictingConditions.length > 0) {
      alerts.push({
        type: 'PRE_EXISTENCE_CONFLICT',
        message: `Admission reason "${reasonForAdmission}" conflicts with pre-existing conditions: ${conflictingConditions.join(', ')}`,
        severity: 'high'
      });
      status = 'flagged';
      if (severity !== 'critical') severity = 'high';
    }
    
    // Check 3: Coverage limit
    if (patient.coverage_limit < 10000) {
      alerts.push({
        type: 'LOW_COVERAGE',
        message: `Coverage limit is only $${patient.coverage_limit}. Emergency care may exceed limit.`,
        severity: 'high'
      });
      if (status === 'approved') status = 'flagged';
      if (severity !== 'critical') severity = 'high';
    }
    
    return {
      status,
      reason: status === 'approved' ? 'All checks passed. Authorization approved.' : 'Policy or patient conflicts detected.',
      severity,
      patient: {
        id: patient.id,
        name: patient.name,
        policy_number: patient.policy_number,
        plan_type: patient.plan_type,
        policy_status: patient.policy_status
      },
      alerts,
      timestamp: new Date().toISOString(),
      recommendation: generateRecommendation(status, alerts, patient)
    };
  } catch (error) {
    console.error('Error in AI agent analysis:', error);
    return {
      status: 'denied',
      reason: 'System error during analysis',
      severity: 'critical',
      alerts: ['SYSTEM_ERROR']
    };
  }
};

/**
 * Generate a human-readable recommendation for the case manager
 */
const generateRecommendation = (status, alerts, patient) => {
  if (status === 'approved') {
    return `AUTOMATIC APPROVAL: Patient ${patient.name} (${patient.policy_number}) is eligible for emergency coverage under ${patient.plan_type} plan.`;
  }
  
  if (alerts.some(a => a.type === 'POLICY_INVALID')) {
    return `URGENT REVIEW REQUIRED: Patient policy is inactive or payment is overdue. Contact patient immediately to update payment status before authorizing care.`;
  }
  
  if (alerts.some(a => a.type === 'PRE_EXISTENCE_CONFLICT')) {
    return `CASE MANAGER REVIEW: Pre-existing condition may apply. Cross-reference policy document and verify coverage exclusions before authorization. Notify hospital of potential liability.`;
  }
  
  return `MANUAL REVIEW NEEDED: Multiple alerts detected. Case manager should verify all details before proceeding.`;
};

module.exports = {
  analyzeAdmission
};
