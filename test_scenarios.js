/**
 * Test script to validate the 3 key scenarios for SATIE
 * Run with: node test_scenarios.js
 */

const aiAgent = require('./services/ai_agent');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m'
};

const log = (color, text) => console.log(`${color}${text}${colors.reset}`);

/**
 * Test Case 1: Pre-existence Conflict
 * Patient: Carlos Andrade
 * Issue: Enters with Hyperglycemic crisis but has Diabetes pre-existing
 * Expected: FLAGGED - Pre-existence Conflict
 */
const testCase1 = async () => {
  log(colors.bright + colors.blue, '\n╔════════════════════════════════════════════════════════╗');
  log(colors.blue, '║ TEST CASE 1: PRE-EXISTENCE CONFLICT                    ║');
  log(colors.blue, '╚════════════════════════════════════════════════════════╝');
  
  console.log('\n📋 Scenario Details:');
  console.log('   Patient: Carlos Andrade (ID: 1725000001)');
  console.log('   Policy: POL-9988-A (Premium Plus) - ACTIVE');
  console.log('   Pre-existing: Diabetes Type 2, Hypertension');
  console.log('   Admission Reason: Hyperglycemic crisis');
  console.log('   Expected: FLAGGED due to pre-existence conflict\n');
  
  const result = await aiAgent.analyzeAdmission('1725000001', 'Hyperglycemic crisis');
  
  console.log('📊 Analysis Result:');
  log(result.status === 'flagged' ? colors.yellow : colors.red, `   Status: ${result.status.toUpperCase()}`);
  log(colors.blue, `   Severity: ${result.severity.toUpperCase()}`);
  console.log(`   Reason: ${result.reason}`);
  
  if (result.alerts.length > 0) {
    console.log('   Alerts:');
    result.alerts.forEach(alert => {
      const alertColor = alert.severity === 'critical' ? colors.red : colors.yellow;
      log(alertColor, `      • [${alert.severity.toUpperCase()}] ${alert.type}: ${alert.message}`);
    });
  }
  
  console.log(`\n💬 Recommendation:\n   ${result.recommendation}`);
  
  const passed = result.status === 'flagged' && result.alerts.some(a => a.type === 'PRE_EXISTENCE_CONFLICT');
  log(passed ? colors.green : colors.red, `\n✓ Test Case 1: ${passed ? 'PASSED ✅' : 'FAILED ❌'}\n`);
  
  return passed;
};

/**
 * Test Case 2: Financial Issue
 * Patient: Maria Belen Paredes
 * Issue: Policy is INACTIVE, last payment was in 2025
 * Expected: FLAGGED - Policy Invalid
 */
const testCase2 = async () => {
  log(colors.bright + colors.blue, '╔════════════════════════════════════════════════════════╗');
  log(colors.blue, '║ TEST CASE 2: FINANCIAL ISSUE (INACTIVE POLICY)          ║');
  log(colors.blue, '╚════════════════════════════════════════════════════════╝');
  
  console.log('\n📋 Scenario Details:');
  console.log('   Patient: Maria Belen Paredes (ID: 1725000002)');
  console.log('   Policy: POL-1122-B (Standard) - INACTIVE');
  console.log('   Last Payment: 2025-12-10 (payment overdue)');
  console.log('   Admission Reason: Broken arm');
  console.log('   Expected: FLAGGED due to inactive policy\n');
  
  const result = await aiAgent.analyzeAdmission('1725000002', 'Broken arm');
  
  console.log('📊 Analysis Result:');
  log(result.status === 'flagged' ? colors.yellow : colors.red, `   Status: ${result.status.toUpperCase()}`);
  log(colors.blue, `   Severity: ${result.severity.toUpperCase()}`);
  console.log(`   Reason: ${result.reason}`);
  
  if (result.alerts.length > 0) {
    console.log('   Alerts:');
    result.alerts.forEach(alert => {
      const alertColor = alert.severity === 'critical' ? colors.red : colors.yellow;
      log(alertColor, `      • [${alert.severity.toUpperCase()}] ${alert.type}: ${alert.message}`);
    });
  }
  
  console.log(`\n💬 Recommendation:\n   ${result.recommendation}`);
  
  const passed = result.status === 'flagged' && result.alerts.some(a => a.type === 'POLICY_INVALID');
  log(passed ? colors.green : colors.red, `\n✓ Test Case 2: ${passed ? 'PASSED ✅' : 'FAILED ❌'}\n`);
  
  return passed;
};

/**
 * Test Case 3: Clean Pass
 * Patient: Juan Sebastian Ortiz
 * Issue: None. Policy is active, admission (Appendicitis) doesn't conflict with Asthma
 * Expected: APPROVED
 */
const testCase3 = async () => {
  log(colors.bright + colors.blue, '╔════════════════════════════════════════════════════════╗');
  log(colors.blue, '║ TEST CASE 3: CLEAN APPROVAL                            ║');
  log(colors.blue, '╚════════════════════════════════════════════════════════╝');
  
  console.log('\n📋 Scenario Details:');
  console.log('   Patient: Juan Sebastian Ortiz (ID: 1725000003)');
  console.log('   Policy: POL-4455-C (Corporate Elite) - ACTIVE');
  console.log('   Pre-existing: Asthma');
  console.log('   Last Payment: 2026-05-01 (current)');
  console.log('   Admission Reason: Appendicitis');
  console.log('   Expected: APPROVED (no conflicts)\n');
  
  const result = await aiAgent.analyzeAdmission('1725000003', 'Appendicitis');
  
  console.log('📊 Analysis Result:');
  log(result.status === 'approved' ? colors.green : colors.yellow, `   Status: ${result.status.toUpperCase()}`);
  log(colors.blue, `   Severity: ${result.severity.toUpperCase()}`);
  console.log(`   Reason: ${result.reason}`);
  
  if (result.alerts.length > 0) {
    console.log('   Alerts:');
    result.alerts.forEach(alert => {
      log(colors.yellow, `      • [${alert.severity.toUpperCase()}] ${alert.type}: ${alert.message}`);
    });
  } else {
    log(colors.green, '   ✓ No alerts detected');
  }
  
  console.log(`\n💬 Recommendation:\n   ${result.recommendation}`);
  
  const passed = result.status === 'approved';
  log(passed ? colors.green : colors.red, `\n✓ Test Case 3: ${passed ? 'PASSED ✅' : 'FAILED ❌'}\n`);
  
  return passed;
};

/**
 * Run all tests
 */
const runAllTests = async () => {
  console.clear();
  log(colors.bright + colors.green, '╔═══════════════════════════════════════════════════════════╗');
  log(colors.green, '║     SATIE - EMERGENCY ALERT SYSTEM - TEST SUITE         ║');
  log(colors.green, '║  Sistema de Alerta Temprana de Emergencias (Ecuador)    ║');
  log(colors.green, '╚═══════════════════════════════════════════════════════╝\n');
  
  const results = [];
  
  try {
    results.push(await testCase1());
    results.push(await testCase2());
    results.push(await testCase3());
    
    // Summary
    log(colors.bright + colors.blue, '╔════════════════════════════════════════════════════════╗');
    log(colors.blue, '║ TEST SUMMARY                                           ║');
    log(colors.blue, '╚════════════════════════════════════════════════════════╝\n');
    
    const passed = results.filter(r => r).length;
    const total = results.length;
    
    log(colors.bright, `Total Tests: ${passed}/${total} PASSED`);
    
    if (passed === total) {
      log(colors.green, '\n🎉 ALL TESTS PASSED! System is ready for production.\n');
    } else {
      log(colors.yellow, '\n⚠️  Some tests failed. Review the system logic.\n');
    }
    
  } catch (error) {
    log(colors.red, `\n❌ Error running tests: ${error.message}\n`);
  }
};

// Run tests
runAllTests();
