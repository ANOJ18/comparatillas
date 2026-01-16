import UrlValidator, { getValidator } from '../utils/urlValidator';

/**
 * Basic test runner
 */
function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`✗ FAIL: ${message}`);
    throw new Error(`Test failed: ${message}`);
  } else {
    console.log(`✓ PASS: ${message}`);
  }
}

/**
 * Test cases for URL Validator
 */
async function runTests(): Promise<void> {
  console.log('\n=== URL Validator Tests ===\n');

  const validator = getValidator({
    whitelist: [
      'nike.com',
      'adidas.com',
      'falabella.com',
      'example.com', // for testing (will be rejected in format validation)
    ],
    timeout: 5000,
  });

  // Test 1: Empty URL
  console.log('\nTest 1: Empty URL');
  const test1 = await validator.validate('');
  assert(!test1.ok, 'Empty URL should be rejected');
  assert(test1.reason.includes('empty'), 'Should mention empty URL');
  console.log(`Reason: ${test1.reason}\n`);

  // Test 2: Placeholder domain
  console.log('Test 2: Placeholder domain (example.com)');
  const test2 = await validator.validate('https://example.com/product/123');
  assert(!test2.ok, 'example.com should be rejected');
  assert(test2.reason.includes('placeholder'), 'Should mention placeholder');
  console.log(`Reason: ${test2.reason}\n`);

  // Test 3: localhost
  console.log('Test 3: localhost URL');
  const test3 = await validator.validate('http://localhost:3000/product');
  assert(!test3.ok, 'localhost should be rejected');
  assert(test3.reason.includes('placeholder'), 'Should mention placeholder');
  console.log(`Reason: ${test3.reason}\n`);

  // Test 4: JavaScript protocol
  console.log('Test 4: JavaScript protocol');
  const test4 = await validator.validate('javascript:alert("xss")');
  assert(!test4.ok, 'JavaScript protocol should be rejected');
  assert(test4.reason.includes('protocol'), 'Should mention protocol issue');
  console.log(`Reason: ${test4.reason}\n`);

  // Test 5: Hash-only URL
  console.log('Test 5: Hash-only URL');
  const test5 = await validator.validate('#section');
  assert(!test5.ok, 'Hash-only URL should be rejected');
  assert(test5.reason.includes('protocol'), 'Should mention protocol issue');
  console.log(`Reason: ${test5.reason}\n`);

  // Test 6: Non-whitelisted domain
  console.log('Test 6: Non-whitelisted domain');
  const test6 = await validator.validate('https://random-store.com/product/123');
  assert(!test6.ok, 'Non-whitelisted domain should be rejected');
  assert(test6.reason.includes('whitelist'), 'Should mention whitelist');
  console.log(`Reason: ${test6.reason}\n`);

  // Test 7: Invalid URL format
  console.log('Test 7: Invalid URL format');
  const test7 = await validator.validate('not a valid url');
  assert(!test7.ok, 'Invalid URL format should be rejected');
  assert(test7.reason.includes('invalid'), 'Should mention invalid format');
  console.log(`Reason: ${test7.reason}\n`);

  // Test 8: Real Nike URL (will test network connectivity)
  console.log('Test 8: Real Nike URL (requires network)');
  try {
    const test8 = await validator.validate('https://www.nike.com/w/mens-shoes-5e1x6zy7jz');
    console.log(`Result: ok=${test8.ok}, reason=${test8.reason}`);
    console.log(`Final URL: ${test8.finalUrl}`);
    if (test8.ok) {
      console.log(`Status: ${test8.statusCode}\n`);
    } else {
      console.log(`Error reason: ${test8.reason}\n`);
    }
  } catch (error: any) {
    console.log(`✓ Network test skipped or failed gracefully: ${error.message}\n`);
  }

  // Test 9: Validation log
  console.log('Test 9: Validation log functionality');
  const log = validator.getValidationLog();
  assert(log.length > 0, 'Validation log should contain entries');
  console.log(`Log entries: ${log.length}`);
  console.log(`Sample entry: ${log[0].url} -> ${log[0].result.ok ? 'OK' : 'FAILED'}\n`);

  // Test 10: Failure summary
  console.log('Test 10: Failure summary');
  const summary = validator.getFailureSummary();
  console.log('Failure reasons:');
  Object.entries(summary).forEach(([reason, count]) => {
    console.log(`  - ${reason}: ${count} times`);
  });
  console.log();

  console.log('=== All Tests Complete ===\n');
}

// Run tests
runTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
