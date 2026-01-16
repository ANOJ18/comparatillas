/**
 * Tests básicos para el pipeline de búsqueda de IA
 * Verificar: normalización, trend matching, validación
 */

import { normalizeQuery, isQuerySearchable } from './queryNormalizer';
import { matchTrend } from './trendCatalog';
import { getSearchProvider } from './searchProvider';

console.log('\n========== NORMALIZER TESTS ==========\n');

// Test 1: Normalización básica
const test1 = normalizeQuery('nike air force 1');
console.log('Test 1 - Nike Air Force 1:');
console.log('  Normalized:', test1.normalized);
console.log('  Brand:', test1.brand);
console.log('  Model:', test1.model);
console.log('  Valid:', test1.isValid);

// Test 2: Normalización con talla
const test2 = normalizeQuery('adidas stan smith 42');
console.log('\nTest 2 - Adidas Stan Smith 42:');
console.log('  Normalized:', test2.normalized);
console.log('  Brand:', test2.brand);
console.log('  Size:', test2.size);
console.log('  Valid:', test2.isValid);

// Test 3: Query corta (debe fallar)
const test3 = normalizeQuery('a');
console.log('\nTest 3 - Short query "a":');
console.log('  Valid:', test3.isValid);
console.log('  Reason:', test3.reason);

// Test 4: Género
const test4 = normalizeQuery('puma rs-x women');
console.log('\nTest 4 - Puma RS-X women:');
console.log('  Normalized:', test4.normalized);
console.log('  Gender:', test4.gender);

console.log('\n========== TREND CATALOG TESTS ==========\n');

// Test 5: Match exacto
const trend1 = matchTrend('Nike Air Force 1', 'nike', 'air force 1');
console.log('Test 5 - Nike Air Force 1 (exact):');
console.log('  Matched:', trend1.matched);
console.log('  Confidence:', trend1.confidence);
console.log('  Reason:', trend1.reason);

// Test 6: Match por brand
const trend2 = matchTrend('adidas', 'adidas');
console.log('\nTest 6 - Adidas (brand only):');
console.log('  Matched:', trend2.matched);
console.log('  Product:', trend2.product?.model);
console.log('  Confidence:', trend2.confidence);

// Test 7: Sin match
const trend3 = matchTrend('unknown brand xyz');
console.log('\nTest 7 - Unknown brand:');
console.log('  Matched:', trend3.matched);
console.log('  Reason:', trend3.reason);

// Test 8: Match por keywords
const trend4 = matchTrend('jordan retro basketball');
console.log('\nTest 8 - Jordan (keywords):');
console.log('  Matched:', trend4.matched);
console.log('  Product:', trend4.product?.model);

console.log('\n========== SEARCH PROVIDER INFO ==========\n');

const provider = getSearchProvider();
console.log('Search Provider:', provider.getProvider());
console.log('Config:', provider.getProviderInfo());

console.log('\n========== ISQUERYSEARCHABLE TESTS ==========\n');

const searchable1 = isQuerySearchable(test1);
console.log('Nike Air Force 1 searchable:', searchable1);

const searchable2 = isQuerySearchable(test3);
console.log('Query "a" searchable:', searchable2);

console.log('\n========== ALL TESTS COMPLETE ==========\n');
