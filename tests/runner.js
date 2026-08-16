// Devil's Advocate - Lightweight Test Suite
const assert = require('assert');

// 1. Scoring Logic Test
function calculateStrengthScore(metrics) {
  const { logic, evidence, relevance, consistency, clarity, persuasiveness } = metrics;
  return Math.round(
    (logic * 0.3) +
    (evidence * 0.2) +
    (relevance * 0.15) +
    (consistency * 0.15) +
    (clarity * 0.1) +
    (persuasiveness * 0.1)
  );
}

// 2. XP Progression Level Mapping Test
function getLevel(xp) {
  if (xp > 2200) return 'Master Debater';
  if (xp > 1500) return 'Critical Thinker';
  if (xp > 1000) return 'Strategist';
  if (xp > 600) return 'Debater';
  if (xp > 300) return 'Reasoner';
  if (xp > 100) return 'Thinker';
  return 'Novice';
}

// 3. Fallacy Threshold Filter Test
function filterFallacies(fallacies, threshold = 0.5) {
  return fallacies.filter(f => f.confidence >= threshold);
}

// Color codes for console output
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const RESET = '\x1b[0m';

console.log('Running Devil\'s Advocate Test Suite...\n');

let passCount = 0;
let failCount = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`${GREEN}✓ PASS:${RESET} ${description}`);
    passCount++;
  } catch (err) {
    console.error(`${RED}✗ FAIL:${RESET} ${description}`);
    console.error(err.message);
    failCount++;
  }
}

// TEST 1: Check score weights
test('Should correctly calculate weighted argument strength score', () => {
  const metrics = {
    logic: 80,         // 80 * 0.3 = 24
    evidence: 70,      // 70 * 0.2 = 14
    relevance: 90,     // 90 * 0.15 = 13.5
    consistency: 90,   // 90 * 0.15 = 13.5
    clarity: 80,       // 80 * 0.1 = 8
    persuasiveness: 80 // 80 * 0.1 = 8
  };                   // Sum: 24 + 14 + 13.5 + 13.5 + 8 + 8 = 81
  
  const score = calculateStrengthScore(metrics);
  assert.strictEqual(score, 81, `Expected 81 but got ${score}`);
});

// TEST 2: Check boundary calculations
test('Should handle border scores for strength calculation', () => {
  const minMetrics = { logic: 0, evidence: 0, relevance: 0, consistency: 0, clarity: 0, persuasiveness: 0 };
  const maxMetrics = { logic: 100, evidence: 100, relevance: 100, consistency: 100, clarity: 100, persuasiveness: 100 };
  
  assert.strictEqual(calculateStrengthScore(minMetrics), 0);
  assert.strictEqual(calculateStrengthScore(maxMetrics), 100);
});

// TEST 3: Level progression XP mapping
test('Should map XP scores to correct reasoning levels', () => {
  assert.strictEqual(getLevel(50), 'Novice', '50 XP should be Novice');
  assert.strictEqual(getLevel(150), 'Thinker', '150 XP should be Thinker');
  assert.strictEqual(getLevel(450), 'Reasoner', '450 XP should be Reasoner');
  assert.strictEqual(getLevel(800), 'Debater', '800 XP should be Debater');
  assert.strictEqual(getLevel(1200), 'Strategist', '1200 XP should be Strategist');
  assert.strictEqual(getLevel(1800), 'Critical Thinker', '1800 XP should be Critical Thinker');
  assert.strictEqual(getLevel(2500), 'Master Debater', '2500 XP should be Master Debater');
});

// TEST 4: Fallacy confidence filters
test('Should filter fallacies below confidence threshold', () => {
  const fallacies = [
    { type: 'Strawman', confidence: 0.8 },
    { type: 'Ad Hominem', confidence: 0.3 },
    { type: 'Slippery Slope', confidence: 0.6 }
  ];
  
  const filtered = filterFallacies(fallacies, 0.5);
  assert.strictEqual(filtered.length, 2, 'Should only return 2 fallacies above 0.5');
  assert.strictEqual(filtered[0].type, 'Strawman');
  assert.strictEqual(filtered[1].type, 'Slippery Slope');
});

console.log(`\nTest results: ${GREEN}${passCount} passed${RESET}, ${failCount > 0 ? RED : GREEN}${failCount} failed${RESET}\n`);
if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
