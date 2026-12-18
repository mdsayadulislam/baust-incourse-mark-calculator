const test = require('node:test');
const assert = require('node:assert/strict');
const { COURSE_CONFIG, GRADING_SCALE } = require('../grading-scale.js');
const CALC = require('../calculator.js');

test('GRADING_SCALE matches BAUST/UGC specification', () => {
  const expected = [
    ['A+', '80-100%', '240-300', 240, 300],
    ['A', '75-79.99%', '225-239.9', 225, 239.9],
    ['A-', '70-74.99%', '210-224.9', 210, 224.9],
    ['B+', '65-69.99%', '195-209.9', 195, 209.9],
    ['B', '60-64.99%', '180-194.9', 180, 194.9],
    ['B-', '55-59.99%', '165-179.9', 165, 179.9],
    ['C+', '50-54.99%', '150-164.9', 150, 164.9],
    ['C', '45-49.99%', '135-149.9', 135, 149.9],
    ['D', '40-44.99%', '120-134.9', 120, 134.9],
    ['F', '<40%', '<120', 0, 120],
  ];

  assert.equal(GRADING_SCALE.length, expected.length);
  expected.forEach(([grade, percentLabel, marksLabel, minTotal, maxTotal], idx) => {
    assert.equal(GRADING_SCALE[idx].grade, grade);
    assert.equal(GRADING_SCALE[idx].percentLabel, percentLabel);
    assert.equal(GRADING_SCALE[idx].marksLabel, marksLabel);
    assert.equal(GRADING_SCALE[idx].minTotal, minTotal);
    assert.equal(GRADING_SCALE[idx].maxTotal, maxTotal);
  });
});

test('computeCtMarks picks best 2 of 3 and converts out of 45 (full marks 15)', () => {
  const result = CALC.computeCtMarks(['10', '14', '12'], 15, COURSE_CONFIG);
  assert.equal(result.hasAnyEntered, true);
  assert.deepEqual(result.counted.map((x) => x.label), ['CT-2', 'CT-3']);
  assert.equal(result.dropped.label, 'CT-1');
  assert.equal(result.bestSum, 26);
  assert.equal(result.denominator, 30);
  assert.equal(CALC.formatScore(result.converted), '39.00');
});

test('computeCtMarks converts correctly for full marks 20 and custom full marks', () => {
  const res20 = CALC.computeCtMarks(['18', '16', '11'], 20, COURSE_CONFIG);
  assert.equal(CALC.formatScore(res20.converted), '38.25');

  const res25 = CALC.computeCtMarks(['20', '22.5', '15'], 25, COURSE_CONFIG);
  assert.equal(CALC.formatScore(res25.converted), '38.25');

  const res10 = CALC.computeCtMarks(['10', '8', '4'], 10, COURSE_CONFIG);
  assert.equal(CALC.formatScore(res10.converted), '40.50');
});

test('computeCtMarks breaks ties deterministically by keeping earlier CTs', () => {
  const res = CALC.computeCtMarks(['12', '10', '10'], 15, COURSE_CONFIG);
  assert.deepEqual(res.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(res.dropped.label, 'CT-3');

  const allTie = CALC.computeCtMarks(['11', '11', '11'], 15, COURSE_CONFIG);
  assert.deepEqual(allTie.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(allTie.dropped.label, 'CT-3');
});

test('computeCtMarks treats empty fields as 0 and handles invalid custom full marks safely', () => {
  const emptyAll = CALC.computeCtMarks(['', '', ''], 15, COURSE_CONFIG);
  assert.equal(emptyAll.hasAnyEntered, false);
  assert.equal(emptyAll.converted, 0);

  const partial = CALC.computeCtMarks(['15', '', '12'], 15, COURSE_CONFIG);
  assert.equal(partial.hasAnyEntered, true);
  assert.deepEqual(partial.counted.map((x) => x.label), ['CT-1', 'CT-3']);
  assert.equal(partial.dropped.label, 'CT-2');
  assert.equal(CALC.formatScore(partial.converted), '40.50');

  const invalidFull = CALC.computeCtMarks(['10', '12', '8'], null, COURSE_CONFIG);
  assert.equal(invalidFull.hasValidFullMarks, false);
  assert.equal(invalidFull.converted, 0);
});

test('parseMark clamps negatives to 0 and values above max to max', () => {
  assert.deepEqual(CALC.parseMark('', 15), {
    value: 0,
    isEmpty: true,
    clamped: false,
    reason: null,
    rawNumber: null,
  });
  assert.equal(CALC.parseMark('-5', 15).value, 0);
  assert.equal(CALC.parseMark('-5', 15).reason, 'min');
  assert.equal(CALC.parseMark('22', 15).value, 15);
  assert.equal(CALC.parseMark('22', 15).reason, 'max');
  assert.equal(CALC.parseMark('13.75', 15).value, 13.75);
});

test('computeInCourseSummary computes exact total out of 120 and percentage', () => {
  const summary = CALC.computeInCourseSummary(
    {
      ctFullMarks: '15',
      ctScores: ['14', '12', '10'],
      assignment: '14',
      performance: '13',
      midTerm: '40',
    },
    COURSE_CONFIG
  );
  assert.equal(CALC.formatScore(summary.ct.converted), '39.00');
  assert.equal(CALC.formatScore(summary.total), '106.00');
  assert.equal(CALC.formatScore(summary.percentage), '88.33');
  assert.equal(summary.hasAnyInput, true);

  const perfect = CALC.computeInCourseSummary(
    {
      ctFullMarks: '20',
      ctScores: ['20', '20', '15'],
      assignment: '15',
      performance: '15',
      midTerm: '45',
    },
    COURSE_CONFIG
  );
  assert.equal(perfect.total, 120);
  assert.equal(perfect.percentage, 100);
});

test('computeInCourseSummary clamps out-of-range inputs cleanly', () => {
  const summary = CALC.computeInCourseSummary(
    {
      ctFullMarks: '15',
      ctScores: ['99', '-2', '10'],
      assignment: '50',
      performance: '-3',
      midTerm: '100',
    },
    COURSE_CONFIG
  );
  assert.equal(CALC.formatScore(summary.ct.converted), '37.50');
  assert.equal(summary.assignment.value, 15);
  assert.equal(summary.performance.value, 0);
  assert.equal(summary.midTerm.value, 45);
  assert.equal(CALC.formatScore(summary.total), '97.50');
});

test('computeCtMarks verifies user test cases (max 15: 10,12,8 and max 20: 15,18,10)', () => {
  const case1 = CALC.computeCtMarks(['10', '12', '8'], 15, COURSE_CONFIG);
  assert.deepEqual(case1.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(case1.dropped.label, 'CT-3');
  assert.equal(case1.bestSum, 22);
  assert.equal(case1.denominator, 30);
  assert.equal(case1.converted, 33);
  assert.equal(CALC.formatScore(case1.converted), '33.00');

  const case2 = CALC.computeCtMarks(['15', '18', '10'], 20, COURSE_CONFIG);
  assert.deepEqual(case2.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(case2.dropped.label, 'CT-3');
  assert.equal(case2.bestSum, 33);
  assert.equal(case2.denominator, 40);
  assert.equal(CALC.formatScore(case2.converted), '37.13');
});

test('estimateFinalExam handles achievable, capped, exact-single, secured, unreachable, and F cases', () => {
  const aPlus = GRADING_SCALE.find((g) => g.grade === 'A+');
  const bPlus = GRADING_SCALE.find((g) => g.grade === 'B+');
  const dGrade = GRADING_SCALE.find((g) => g.grade === 'D');
  const fGrade = GRADING_SCALE.find((g) => g.grade === 'F');

  const normal = CALC.estimateFinalExam(90, bPlus, 180);
  assert.equal(normal.status, 'achievable');
  assert.equal(normal.displayMin, 105);
  assert.equal(normal.displayMax, 119.9);
  assert.equal(normal.minSecured, false);
  assert.equal(normal.exactSingle, false);

  const capped = CALC.estimateFinalExam(90, aPlus, 180);
  assert.equal(capped.status, 'partial');
  assert.equal(capped.cappedHigh, true);
  assert.equal(capped.displayMin, 150);
  assert.equal(capped.displayMax, 180);

  const exactSingle = CALC.estimateFinalExam(60, aPlus, 180);
  assert.equal(exactSingle.exactSingle, true);
  assert.equal(exactSingle.displayMin, 180);
  assert.equal(exactSingle.displayMax, 180);

  const unreachableTight = CALC.estimateFinalExam(59.9, aPlus, 180);
  assert.equal(unreachableTight.status, 'unreachable');
  assert.equal(unreachableTight.shortfall, 0.1);
  assert.equal(CALC.findMaxAchievableGrade(59.9, GRADING_SCALE, 180).entry.grade, 'A');

  const unreachable = CALC.estimateFinalExam(50, aPlus, 180);
  assert.equal(unreachable.status, 'unreachable');
  assert.equal(unreachable.maxPossibleTotal, 230);
  assert.equal(unreachable.shortfall, 10);
  assert.equal(CALC.findMaxAchievableGrade(50, GRADING_SCALE, 180).entry.grade, 'A');

  const securedMin = CALC.estimateFinalExam(120, dGrade, 180);
  assert.equal(securedMin.status, 'achievable');
  assert.equal(securedMin.minSecured, true);
  assert.equal(securedMin.displayMin, 0);
  assert.equal(securedMin.displayMax, 14.9);

  const failRange = CALC.estimateFinalExam(90, fGrade, 180);
  assert.equal(failRange.status, 'below_threshold');
  assert.equal(failRange.displayMax, 30);

  const failExceeded = CALC.estimateFinalExam(120, fGrade, 180);
  assert.equal(failExceeded.status, 'exceeded');
});

test('formatSummaryText outputs clean text summary with optional target grade', () => {
  const summary = CALC.computeInCourseSummary(
    {
      ctFullMarks: '15',
      ctScores: ['14', '12', '10'],
      assignment: '14',
      performance: '13',
      midTerm: '40',
    },
    COURSE_CONFIG
  );
  const aPlus = GRADING_SCALE[0];
  const estimate = CALC.estimateFinalExam(summary.total, aPlus, 180);
  const text = CALC.formatSummaryText(summary, estimate, COURSE_CONFIG);

  assert.match(text, /BAUST In-course Mark Calculation/);
  assert.match(text, /CT-1: 14 \(Counted\)/);
  assert.match(text, /CT-2: 12 \(Counted\)/);
  assert.match(text, /CT-3: 10 \(Dropped\)/);
  assert.match(text, /Converted CT: 39\.00 \/ 45/);
  assert.match(text, /Total In-course: 106\.00 \/ 120 \(88\.33%\)/);
  assert.match(text, /Target Grade A\+ \(240-300 \/ 300\): 134\.00 - 180\.00 \/ 180/);

  const exactSummary = CALC.computeInCourseSummary(
    { ctFullMarks: '15', ctScores: ['10', '10', '0'], assignment: '10', performance: '10', midTerm: '10' },
    COURSE_CONFIG
  );
  const exactEst = CALC.estimateFinalExam(exactSummary.total, aPlus, 180);
  assert.match(
    CALC.formatSummaryText(exactSummary, exactEst, COURSE_CONFIG),
    /Target Grade A\+ \(240-300 \/ 300\): 180\.00 \/ 180/
  );

  const securedSummary = CALC.computeInCourseSummary(
    { ctFullMarks: '15', ctScores: ['15', '15', '15'], assignment: '15', performance: '15', midTerm: '45' },
    COURSE_CONFIG
  );
  const dGrade = GRADING_SCALE.find((g) => g.grade === 'D');
  const securedEst = CALC.estimateFinalExam(securedSummary.total, dGrade, 180);
  assert.match(
    CALC.formatSummaryText(securedSummary, securedEst, COURSE_CONFIG),
    /Target Grade D \(120-134\.9 \/ 300\): 0\.00 - 14\.90 \/ 180 \(min already secured\)/
  );
});

test('getScoreTier and getGradeColorTier map exact bands and colors', () => {
  assert.equal(CALC.getScoreTier(100).tier, 'high');
  assert.equal(CALC.getScoreTier(80).tier, 'high');
  assert.equal(CALC.getScoreTier(79.99).tier, 'good');
  assert.equal(CALC.getScoreTier(60).tier, 'good');
  assert.equal(CALC.getScoreTier(59.99).tier, 'mid');
  assert.equal(CALC.getScoreTier(40).tier, 'mid');
  assert.equal(CALC.getScoreTier(39.99).tier, 'low');
  assert.equal(CALC.getScoreTier(0).tier, 'low');

  assert.equal(CALC.getGradeColorTier('A+'), 'emerald');
  assert.equal(CALC.getGradeColorTier('A'), 'emerald');
  assert.equal(CALC.getGradeColorTier('A-'), 'blue');
  assert.equal(CALC.getGradeColorTier('B+'), 'blue');
  assert.equal(CALC.getGradeColorTier('B'), 'blue');
  assert.equal(CALC.getGradeColorTier('B-'), 'amber');
  assert.equal(CALC.getGradeColorTier('C+'), 'amber');
  assert.equal(CALC.getGradeColorTier('C'), 'amber');
  assert.equal(CALC.getGradeColorTier('D'), 'rose');
  assert.equal(CALC.getGradeColorTier('F'), 'rose');
});
