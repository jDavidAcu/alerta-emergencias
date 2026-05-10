/**
 * Notification Service
 * Handles multi-channel alerts: WhatsApp, Email, and Internal Dashboard
 * 
 * For hackathon: Uses mock implementation, ready for real API integration
 */

/**
 * Send notifications via multiple channels simultaneously
 */
const sendAlerts = async (analysisResult, caseManagerContact, hospitalContact) => {
  try {
    // Use Promise.all() to send all notifications simultaneously
    const notifications = [];
    
    // Alert 1: To Case Manager via WhatsApp Business API
    notifications.push(
      sendWhatsAppAlert(caseManagerContact, analysisResult)
    );
    
    // Alert 2: To Hospital via Email
    notifications.push(
      sendEmailAlert(hospitalContact, analysisResult)
    );
    
    // Alert 3: Log to dashboard (internal system)
    notifications.push(
      logToDashboard(analysisResult)
    );
    
    // Wait for all notifications to be sent
    const results = await Promise.all(notifications);
    
    return {
      success: true,
      message: 'All notifications sent successfully',
      sentAt: new Date().toISOString(),
      channels: results
    };
  } catch (error) {
    console.error('Error sending alerts:', error);
    return {
      success: false,
      message: 'Error sending notifications',
      error: error.message
    };
  }
};

/**
 * Mock WhatsApp Business API alert
 * In production, this would use: twilio, meta's official API, or local provider
 */
const sendWhatsAppAlert = async (phoneNumber, analysisResult) => {
  return new Promise((resolve) => {
    // Mock delay to simulate API call
    setTimeout(() => {
      const messageText = formatWhatsAppMessage(analysisResult);
      console.log(`\n📱 WhatsApp Alert sent to ${phoneNumber}:`);
      console.log(messageText);
      
      resolve({
        channel: 'WhatsApp',
        phone: phoneNumber,
        status: 'sent',
        timestamp: new Date().toISOString(),
        messagePreview: messageText.substring(0, 100)
      });
    }, 100);
  });
};

/**
 * Mock Email alert
 * In production, use: nodemailer, SendGrid, AWS SES, etc.
 */
const sendEmailAlert = async (emailAddress, analysisResult) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const subject = formatEmailSubject(analysisResult);
      const body = formatEmailBody(analysisResult);
      
      console.log(`\n📧 Email sent to ${emailAddress}:`);
      console.log(`Subject: ${subject}`);
      console.log(`Body (preview): ${body.substring(0, 150)}...`);
      
      resolve({
        channel: 'Email',
        email: emailAddress,
        status: 'sent',
        timestamp: new Date().toISOString(),
        subject
      });
    }, 100);
  });
};

/**
 * Log to internal dashboard
 */
const logToDashboard = async (analysisResult) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`\n📊 Dashboard logged:`);
      console.log(`Patient: ${analysisResult.patient.name}`);
      console.log(`Status: ${analysisResult.status.toUpperCase()}`);
      console.log(`Severity: ${analysisResult.severity.toUpperCase()}`);
      
      resolve({
        channel: 'Dashboard',
        status: 'logged',
        timestamp: new Date().toISOString()
      });
    }, 50);
  });
};

/**
 * Format WhatsApp message
 */
const formatWhatsAppMessage = (result) => {
  const icon = result.status === 'approved' ? '✅' : '⚠️';
  
  let message = `${icon} *ALERTA DE ADMISIÓN - SATIE*\n\n`;
  message += `*Paciente:* ${result.patient.name}\n`;
  message += `*Cédula:* ${result.patient.id}\n`;
  message += `*Estado:* ${result.status.toUpperCase()}\n`;
  message += `*Severidad:* ${result.severity.toUpperCase()}\n\n`;
  
  if (result.alerts.length > 0) {
    message += `*Alertas:*\n`;
    result.alerts.forEach(alert => {
      message += `• ${alert.type}: ${alert.message}\n`;
    });
  }
  
  message += `\n*Recomendación:*\n${result.recommendation}`;
  
  return message;
};

/**
 * Format Email subject
 */
const formatEmailSubject = (result) => {
  const prefix = result.status === 'approved' ? '[APROBADO]' : '[REQUIERE REVISIÓN]';
  return `${prefix} Alerta de Admisión - ${result.patient.name}`;
};

/**
 * Format Email body
 */
const formatEmailBody = (result) => {
  let body = `Sistema de Alerta Temprana de Emergencias (SATIE)\n\n`;
  body += `Información del Paciente:\n`;
  body += `- Nombre: ${result.patient.name}\n`;
  body += `- Cédula: ${result.patient.id}\n`;
  body += `- Póliza: ${result.patient.policy_number}\n`;
  body += `- Plan: ${result.patient.plan_type}\n`;
  body += `- Estado de Póliza: ${result.patient.policy_status}\n\n`;
  
  body += `Análisis del Caso:\n`;
  body += `- Estado: ${result.status}\n`;
  body += `- Severidad: ${result.severity}\n`;
  body += `- Motivo: ${result.reason}\n\n`;
  
  if (result.alerts.length > 0) {
    body += `Alertas Detectadas:\n`;
    result.alerts.forEach((alert, index) => {
      body += `${index + 1}. [${alert.severity}] ${alert.type}: ${alert.message}\n`;
    });
    body += `\n`;
  }
  
  body += `Recomendación:\n${result.recommendation}\n\n`;
  body += `Timestamp: ${result.timestamp}\n`;
  
  return body;
};

module.exports = {
  sendAlerts
};
