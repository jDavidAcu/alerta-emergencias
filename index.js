const express = require('express');
const webhookRoutes = require('./routes/webhook');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Register webhook routes
app.use('/webhook', webhookRoutes);

// Root endpoint with documentation
app.get('/', (req, res) => {
  res.json({
    service: 'SATIE - Sistema de Alerta Temprana de Emergencias',
    version: '1.0.0',
    description: 'AI-powered emergency alert system for insurance companies in Ecuador',
    endpoints: {
      webhook: {
        post: '/webhook/ingreso',
        description: 'Main webhook from Hospital HIS when patient enters Triage',
        example_body: {
          patientId: '1725000001',
          reasonForAdmission: 'Hyperglycemic crisis',
          hospitalCode: 'HOS001',
          timestamp: '2026-05-10T14:30:00Z',
          caseManagerPhone: '+593999999999',
          caseManagerEmail: 'gerente@seguro.ec'
        }
      },
      health: {
        get: '/webhook/health',
        description: 'System health check'
      }
    },
    features: [
      'Real-time policy validation',
      'Pre-existence conflict detection',
      'Multi-channel notifications (WhatsApp, Email, Dashboard)',
      'LOPDP Compliance ready',
      'Authorization time: <30 seconds'
    ],
    compliance: {
      lopdp: 'Ley Orgánica de Protección de Datos Personales (LOPDP)',
      data_sovereignty: 'Local processing - no cloud data transmission',
      security: 'Ready for HL7/FHIR integration'
    }
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 SATIE Server running on http://localhost:${PORT}`);
  console.log(`📡 Webhook endpoint: POST http://localhost:${PORT}/webhook/ingreso`);
  console.log(`🏥 Ready to receive alerts from Hospital HIS systems\n`);
}); 
