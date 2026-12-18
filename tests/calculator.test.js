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

test('computeCtMarks normalizes uniform 15 and uniform 20 test cases accurately', () => {
  const case1 = CALC.computeCtMarks(
    [
      { obtained: '10', fullMarks: '15', isAbsent: false },
      { obtained: '12', fullMarks: '15', isAbsent: false },
      { obtained: '8', fullMarks: '15', isAbsent: false },
    ],
    COURSE_CONFIG
  );
  assert.deepEqual(case1.entries.map((x) => CALC.formatScore(x.normalized)), ['10.00', '12.00', '8.00']);
  assert.deepEqual(case1.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(case1.dropped.label, 'CT-3');
  assert.equal(case1.converted, 33);
  assert.equal(CALC.formatScore(case1.converted), '33.00');

  const case2 = CALC.computeCtMarks(
    [
      { obtained: '15', fullMarks: '20', isAbsent: false },
      { obtained: '18', fullMarks: '20', isAbsent: false },
      { obtained: '10', fullMarks: '20', isAbsent: false },
    ],
    COURSE_CONFIG
  );
  assert.deepEqual(case2.entries.map((x) => CALC.formatScore(x.normalized)), ['11.25', '13.50', '7.50']);
  assert.deepEqual(case2.counted.map((x) => x.label), ['CT-1', 'CT-2']);
  assert.equal(case2.dropped.label, 'CT-3');
  assert.equal(CALC.formatScore(case2.converted), '37.13');
});

test('computeCtMarks handles mixed individual full marks (10, 15, 20, custom)', () => {
  const mixed = CALC.computeCtMarks(
    [
      { obtained: '12', fullMarks: '15', isAbsent: false }, // 12.00 / 15
      { obtained: '16', fullMarks: '20', isAbsent: false }, // 12.00 / 15
      { obtained: '9', fullMarks: '10', isAbsent: false },  // 13.50 / 15
    ],
    COURSE_CONFIG
  );
  assert.deepEqual(mixed.entries.map((x) => CALC.formatScore(x.normalized)), ['12.00', '12.00', '13.50']);
  assert.deepEqual(mixed.counted.map((x) => x.label), ['CT-1', 'CT-3']);
  assert.equal(mixed.dropped.label, 'CT-2');
  assert.equal(CALC.formatScore(mixed.converted), '38.25');

  const customMix = CALC.computeCtMarks(
    [
      { obtained: '25', fullMarks: '30', isAbsent: false }, // 12.50 / 15
      { obtained: '20', fullMarks: '25', isAbsent: false }, // 12.00 / 15
      { obtained: '10', fullMarks: '10', isAbsent: false }, // 15.00 / 15
    ],
    COURSE_CONFIG
  );
  assert.deepEqual(customMix.entries.map((x) => CALC.formatScore(x.normalized)), ['12.50', '12.00', '15.00']);
  assert.deepEqual(customMix.counted.map((x) => x.label), ['CT-1', 'CT-3']);
  assert.equal(customMix.dropped.label, 'CT-2');
  assert.equal(CALC.formatScore(customMix.converted), '41.25');
});

test('computeCtMarks handles Absent toggle and drops absent CT on 0 ties', () => {
  const oneAbsent = CALC.computeCtMarks(
    [
      { obtained: '14', fullMarks: '15', isAbsent: true }, // forced to 0
      { obtained: '0', fullMarks: '15', isAbsent: false }, // present 0 beats absent 0
      { obtained: '12', fullMarks: '20', isAbsent: false }, // 9.00 / 15
    ],
    COURSE_CONFIG
  );
  assert.equal(oneAbsent.hasAnyEntered, true);
  assert.equal(oneAbsent.entries[0].obtained, 0);
  assert.equal(oneAbsent.entries[0].normalized, 0);
  assert.equal(oneAbsent.dropped.label, 'CT-1');
  assert.deepEqual(oneAbsent.counted.map((x) => x.label), ['CT-2', 'CT-3']);
  assert.equal(CALC.formatScore(oneAbsent.converted), '13.50');

  const twoAbsent = CALC.computeCtMarks(
    [
      { obtained: '', fullMarks: '15', isAbsent: true },
      { obtained: '', fullMarks: '20', isAbsent: true },
      { obtained: '12', fullMarks: '15', isAbsent: false },
    ],
    COURSE_CONFIG
  );
  assert.deepEqual(twoAbsent.counted.map((x) => x.label), ['CT-1', 'CT-3']);
  assert.equal(twoAbsent.dropped.label, 'CT-2');
  assert.equal(CALC.formatScore(twoAbsent.converted), '18.00');
});

test('computeCtMarks prevents division by zero and clamps per CT full mark', () => {
  const divZero = CALC.computeCtMarks(
    [
      { obtained: '10', fullMarks: '0', isAbsent: false },
      { obtained: '12', fullMarks: '', isAbsent: false },
      { obtained: '8', fullMarks: '10', isAbsent: false },
    ],
    COURSE_CONFIG
  );
  assert.equal(divZero.invalidFullMarksCount, 2);
  assert.equal(divZero.entries[0].hasValidFullMarks, false);
  assert.equal(divZero.entries[0].normalized, 0);
  assert.equal(Number.isNaN(divZero.converted), false);
  assert.equal(Number.isFinite(divZero.converted), true);
  assert.equal(CALC.formatScore(divZero.converted), '18.00');

  const perCtClamp = CALC.computeCtMarks(
    [
      { obtained: '20', fullMarks: '10', isAbsent: false }, // capped at 10 -> 15.00
      { obtained: '18', fullMarks: '20', isAbsent: false }, // valid -> 13.50
      { obtained: '-4', fullMarks: '15', isAbsent: false }, // capped at 0 -> 0.00
    ],
    COURSE_CONFIG
  );
  assert.equal(perCtClamp.entries[0].obtained, 10);
  assert.equal(perCtClamp.entries[0].exceedsMax, true);
  assert.equal(perCtClamp.entries[1].obtained, 18);
  assert.equal(perCtClamp.entries[2].obtained, 0);
  assert.equal(CALC.formatScore(perCtClamp.converted), '42.75');
});

test('computeCtMarks treats empty fields as pending when none entered or absent', () => {
  const emptyAll = CALC.computeCtMarks(
    [
      { obtained: '', fullMarks: '15', isAbsent: false },
      { obtained: '', fullMarks: '15', isAbsent: false },
      { obtained: '', fullMarks: '15', isAbsent: false },
    ],
    COURSE_CONFIG
  );
  assert.equal(emptyAll.hasAnyEntered, false);
  assert.equal(emptyAll.converted, 0);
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
      ctItems: [
        { obtained: '12', fullMarks: '15', isAbsent: false }, // 12.00
        { obtained: '18', fullMarks: '20', isAbsent: false }, // 13.50
        { obtained: '0', fullMarks: '10', isAbsent: true },   // 0.00
      ],
      assignment: '14',
      performance: '13',
      midTerm: '40',
    },
    COURSE_CONFIG
  );
  assert.equal(CALC.formatScore(summary.ct.converted), '38.25');
  assert.equal(CALC.formatScore(summary.total), '105.25');
  assert.equal(CALC.formatScore(summary.percentage), '87.71');
  assert.equal(summary.hasAnyInput, true);

  const perfect = CALC.computeInCourseSummary(
    {
      ctItems: [
        { obtained: '10', fullMarks: '10', isAbsent: false },
        { obtained: '20', fullMarks: '20', isAbsent: false },
        { obtained: '15', fullMarks: '15', isAbsent: false },
      ],
      assignment: '15',
      performance: '15',
      midTerm: '45',
    },
    COURSE_CONFIG
  );
  assert.equal(perfect.total, 120);
  assert.equal(perfect.percentage, 100);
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

test('formatSummaryText outputs raw marks, full marks, Absent status, normalized / 15, and total / 45', () => {
  const summary = CALC.computeInCourseSummary(
    {
      ctItems: [
        { obtained: '12', fullMarks: '15', isAbsent: false },
        { obtained: '18', fullMarks: '20', isAbsent: false },
        { obtained: '10', fullMarks: '10', isAbsent: true },
      ],
      assignment: '14',
      performance: '13',
      midTerm: '40',
    },
    COURSE_CONFIG
  );
  const aPlus = GRADING_SCALE[0];
  const estimate = CALC.estimateFinalExam(summary.total, aPlus, 180);
  const text = CALC.formatSummaryText(summary, estimate, COURSE_CONFIG);

  assert.match(text, /CT-1: 12 \/ 15 -> 12\.00 \/ 15 \(Counted\)/);
  assert.match(text, /CT-2: 18 \/ 20 -> 13\.50 \/ 15 \(Counted\)/);
  assert.match(text, /CT-3: Absent \(0 \/ 10\) -> 0\.00 \/ 15 \(Dropped\)/);
  assert.match(text, /Converted CT: 38\.25 \/ 45 \(\(12\.00 \+ 13\.50\) x 1\.5\)/);
  assert.match(text, /Total In-course: 105\.25 \/ 120 \(87\.71%\)/);
  assert.match(text, /Target Grade A\+ \(240-300 \/ 300\): 134\.75 - 180\.00 \/ 180/);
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

test('planTargetGrade computes achievable, secured, and unreachable target grades', () => {
  const aPlus = GRADING_SCALE.find((g) => g.grade === 'A+');
  const dGrade = GRADING_SCALE.find((g) => g.grade === 'D');

  const achievable = CALC.planTargetGrade(90, aPlus, 180);
  assert.equal(achievable.status, 'achievable');
  assert.equal(achievable.requiredMark, 150);
  assert.equal(CALC.formatScore(achievable.percentOfFinal), '83.33');

  const secured = CALC.planTargetGrade(120, dGrade, 180);
  assert.equal(secured.status, 'secured');
  assert.equal(secured.requiredMark, 0);
  assert.equal(secured.percentOfFinal, 0);

  const unreachable = CALC.planTargetGrade(50, aPlus, 180);
  assert.equal(unreachable.status, 'unreachable');
  assert.equal(unreachable.requiredMark, 190);
  assert.equal(unreachable.shortfall, 10);
  assert.equal(unreachable.maxPossibleTotal, 230);
});

test('computePassRequirement returns minimum final mark to pass (D = 120/300)', () => {
  const partial = CALC.computePassRequirement(85.5, GRADING_SCALE, 180);
  assert.equal(partial.grade, 'D');
  assert.equal(partial.minTotal, 120);
  assert.equal(partial.requiredMark, 34.5);
  assert.equal(partial.secured, false);
  assert.equal(partial.unreachable, false);

  const secured = CALC.computePassRequirement(120, GRADING_SCALE, 180);
  assert.equal(secured.requiredMark, 0);
  assert.equal(secured.secured, true);

  const zeroInCourse = CALC.computePassRequirement(0, GRADING_SCALE, 180);
  assert.equal(zeroInCourse.requiredMark, 120);
  assert.equal(zeroInCourse.secured, false);
});

test('computeSemesterSummary calculates course count, credits, and weighted Expected SGPA', () => {
  const summary = CALC.computeSemesterSummary(
    [
      { creditHours: 3.0, targetGrade: 'A+' }, // 3 * 4.00 = 12.00
      { creditHours: 3.0, targetGrade: 'A' },  // 3 * 3.75 = 11.25
      { creditHours: 1.5, targetGrade: 'B+' }, // 1.5 * 3.25 = 4.875
      { creditHours: null, targetGrade: 'A' }, // ignored for SGPA (no credit)
      { creditHours: 3.0, targetGrade: '' },   // counts toward totalCredits, not SGPA
    ],
    GRADING_SCALE
  );

  assert.equal(summary.totalCourses, 5);
  assert.equal(summary.totalCredits, 10.5);
  assert.equal(summary.gradedCredits, 7.5);
  assert.equal(summary.gradedCount, 3);
  assert.equal(summary.expectedSgpa, 3.75);

  const empty = CALC.computeSemesterSummary([], GRADING_SCALE);
  assert.equal(empty.totalCourses, 0);
  assert.equal(empty.totalCredits, 0);
  assert.equal(empty.expectedSgpa, null);
});

test('encodeShareParams and decodeShareParams round-trip full calculator state', () => {
  const payload = {
    cts: [
      { obtained: '12', fullPreset: '15', customFull: '', isAbsent: false },
      { obtained: '18', fullPreset: 'custom', customFull: '25', isAbsent: false },
      { obtained: '', fullPreset: '20', customFull: '', isAbsent: true },
    ],
    assignment: '14',
    performance: '13.5',
    midTerm: '40',
    selectedGrade: 'A',
    estimatorMode: 'target',
    courseName: 'CSE 3101',
  };

  const query = CALC.encodeShareParams(payload);
  const decoded = CALC.decodeShareParams('?' + query, COURSE_CONFIG, GRADING_SCALE);

  assert.deepEqual(decoded, payload);
  assert.equal(CALC.decodeShareParams('', COURSE_CONFIG, GRADING_SCALE), null);
  assert.equal(CALC.decodeShareParams('?foo=bar', COURSE_CONFIG, GRADING_SCALE), null);
});
