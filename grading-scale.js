/**
 * BAUST In-course Mark Calculation - Configuration & Grading Scale
 * ----------------------------------------------------------------
 * Edit this file to customize the grading scale or mark distribution.
 * No build step is required; save this file and refresh the browser.
 *
 * Each entry in GRADING_SCALE defines:
 *   grade       : Letter grade shown in the UI (e.g., "A+")
 *   gpa         : Grade point value on the 4.00 scale
 *   minPercent  : Inclusive lower percentage bound (out of 100%)
 *   maxPercent  : Upper percentage bound (exclusive when exclusiveMax is true)
 *   minTotal    : Inclusive lower mark bound (out of 300)
 *   maxTotal    : Upper mark bound (out of 300; exclusive when exclusiveMax is true)
 *   percentLabel: Human-readable percentage range label
 *   marksLabel  : Human-readable 300-mark range label
 *   exclusiveMax: Optional boolean for open upper bound (used for F: <120)
 */

(function (root, factory) {
  const exported = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.BAUST_CONFIG = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const COURSE_CONFIG = Object.freeze({
    title: 'BAUST In-course Mark Calculation',
    ctCount: 3,
    ctBestCount: 2,
    ctNormalizeTo: 15,
    ctFullMarksPresets: Object.freeze([10, 15, 20]),
    defaultCtFullMarks: 15,
    maxCustomCtFullMarks: 500,
    ctConvertedMax: 45,
    assignmentMax: 15,
    performanceMax: 15,
    midTermMax: 45,
    inCourseTotalMax: 120,
    finalExamMax: 180,
    grandTotalMax: 300,
  });

  const GRADING_SCALE = Object.freeze([
    {
      grade: 'A+',
      gpa: 4.0,
      minPercent: 80,
      maxPercent: 100,
      minTotal: 240,
      maxTotal: 300,
      percentLabel: '80-100%',
      marksLabel: '240-300',
    },
    {
      grade: 'A',
      gpa: 3.75,
      minPercent: 75,
      maxPercent: 79.99,
      minTotal: 225,
      maxTotal: 239.9,
      percentLabel: '75-79.99%',
      marksLabel: '225-239.9',
    },
    {
      grade: 'A-',
      gpa: 3.5,
      minPercent: 70,
      maxPercent: 74.99,
      minTotal: 210,
      maxTotal: 224.9,
      percentLabel: '70-74.99%',
      marksLabel: '210-224.9',
    },
    {
      grade: 'B+',
      gpa: 3.25,
      minPercent: 65,
      maxPercent: 69.99,
      minTotal: 195,
      maxTotal: 209.9,
      percentLabel: '65-69.99%',
      marksLabel: '195-209.9',
    },
    {
      grade: 'B',
      gpa: 3.0,
      minPercent: 60,
      maxPercent: 64.99,
      minTotal: 180,
      maxTotal: 194.9,
      percentLabel: '60-64.99%',
      marksLabel: '180-194.9',
    },
    {
      grade: 'B-',
      gpa: 2.75,
      minPercent: 55,
      maxPercent: 59.99,
      minTotal: 165,
      maxTotal: 179.9,
      percentLabel: '55-59.99%',
      marksLabel: '165-179.9',
    },
    {
      grade: 'C+',
      gpa: 2.5,
      minPercent: 50,
      maxPercent: 54.99,
      minTotal: 150,
      maxTotal: 164.9,
      percentLabel: '50-54.99%',
      marksLabel: '150-164.9',
    },
    {
      grade: 'C',
      gpa: 2.25,
      minPercent: 45,
      maxPercent: 49.99,
      minTotal: 135,
      maxTotal: 149.9,
      percentLabel: '45-49.99%',
      marksLabel: '135-149.9',
    },
    {
      grade: 'D',
      gpa: 2.0,
      minPercent: 40,
      maxPercent: 44.99,
      minTotal: 120,
      maxTotal: 134.9,
      percentLabel: '40-44.99%',
      marksLabel: '120-134.9',
    },
    {
      grade: 'F',
      gpa: 0.0,
      minPercent: 0,
      maxPercent: 40,
      minTotal: 0,
      maxTotal: 120,
      percentLabel: '<40%',
      marksLabel: '<120',
      exclusiveMax: true,
    },
  ]);

  return {
    COURSE_CONFIG,
    GRADING_SCALE,
  };
});
