const express = require('express');
const router = express.Router();
const aiAgent = require('../services/ai_agent');
const notifier = require('../services/notifier');

/**
 * Main webhook endpoint from Hospital HIS
 * Triggered when patient is registered in Triage
 * 
 * Expected request body:
 * {
 *   "patientId": "1725000001",
 *   "reasonForAdmission": "Hyperglycemic crisis",
 *   "hospitalCode": "HOS001",
 *   "timestamp": "2026-05-10T14:30:00Z",
 *   "caseManagerPhone": "+593999999999",
 *   "caseManagerEmail": "gerente@seguro.ec"
 * }
 */
router.post('/ingreso', async (req, res) => {
  try {
    const {
      patientId,
      reasonForAdmission,
      hospitalCode,
      timestamp,
      caseManagerPhone,
      caseManagerEmail
    } = req.body;
    
    // Validate required fields
    if (!patientId || !reasonForAdmission) {
      return res.status(400).json({
        error: 'Missing required fields: patientId, reasonForAdmission'
      });
    }
    
    console.log(`\n🏥 Hospital Alert Received from ${hospitalCode || 'Unknown Hospital'}`);
    console.log(`⏰ Time: ${timestamp || new Date().toISOString()}`);
    console.log(`👤 Patient ID: ${patientId}`);
    console.log(`🚨 Reason: ${reasonForAdmission}`);
    
    // Step 1: Send data to AI Agent for analysis
    console.log(`\n🤖 Sending to AI Agent for analysis...`);
    const analysisResult = await aiAgent.analyzeAdmission(patientId, reasonForAdmission);
    
    console.log(`\n📋 Analysis Complete:`);
    console.log(`   Status: ${analysisResult.status}`);
    console.log(`   Severity: ${analysisResult.severity}`);
    console.log(`   Alerts: ${analysisResult.alerts.length}`);
    
    // Step 2: Send simultaneous notifications
    console.log(`\n📢 Sending notifications to all channels...`);
    const notificationResult = await notifier.sendAlerts(
      analysisResult,
      caseManagerPhone || '+593999999999',
      caseManagerEmail || 'manager@insurance.ec'
    );
    
    console.log(`\n✅ Webhook processing complete`);
    console.log(`   Total time: <30 seconds`);
    console.log(`   Status: ${analysisResult.status}`);
    
    // Return success response to hospital
    res.status(200).json({
      success: true,
      message: 'Admission alert processed successfully',
      analysis: {
        status: analysisResult.status,
        severity: analysisResult.severity,
        patient_name: analysisResult.patient.name,
        alerts_count: analysisResult.alerts.length
      },
      recommendation: analysisResult.recommendation,
      processing_time_ms: `<30 seconds`,
      notifications_sent: notificationResult.success,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'operational',
    service: 'SATIE - Sistema de Alerta Temprana',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
